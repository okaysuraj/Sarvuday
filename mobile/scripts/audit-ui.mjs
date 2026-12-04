import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'src');
function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(resolve(directory, entry.name))
      : /\.tsx?$/.test(entry.name)
        ? [resolve(directory, entry.name)]
        : [],
  );
}
const all = files(source);
const parsed = new Map(
  all.map((file) => [
    file,
    ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      file.endsWith('tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    ),
  ]),
);
const errors = [];
const counts = { touchControls: 0, inputs: 0, scrollContainers: 0 };
for (const [file, ast] of parsed) {
  const name = relative(root, file).replaceAll('\\', '/');
  const walk = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(ast);
      const attributes = node.attributes.properties;
      const names = new Set(
        attributes.filter(ts.isJsxAttribute).map((attribute) => attribute.name.getText(ast)),
      );
      const spread = attributes.some(ts.isJsxSpreadAttribute);
      if (
        /^(TouchableOpacity|TouchableHighlight|TouchableWithoutFeedback|Pressable|Button)$/.test(
          tag,
        )
      )
        errors.push(name + ': use the shared Touch or Action component for ' + tag);
      if (
        /^(ScrollView|Animated\.ScrollView|FlatList|SectionList)$/.test(tag) &&
        !name.endsWith('common/Scroll.tsx')
      )
        errors.push(
          name + ': use AppScroll or AppList for consistent scroll and keyboard behavior',
        );
      if (/^(Touch|Action|CustomButton|ChoiceRow)$/.test(tag)) {
        counts.touchControls++;
        if (!names.has('onPress') && !spread) errors.push(name + ': ' + tag + ' has no action');
      }
      if (tag === 'TextInput') {
        counts.inputs++;
        if (!names.has('accessibilityLabel') && !spread)
          errors.push(name + ': text input has no accessible label');
      }
      if (/^(AppScroll|AppList|Screen)$/.test(tag)) counts.scrollContainers++;
    }
    ts.forEachChild(node, walk);
  };
  walk(ast);
}

function resolveImport(from, specifier) {
  if (!specifier.startsWith('.') && !specifier.startsWith('@/')) return [];
  const base = specifier.startsWith('@/')
    ? resolve(source, specifier.slice(2))
    : resolve(dirname(from), specifier);
  return [base + '.tsx', base + '.native.tsx', base + '.ts', resolve(base, 'index.tsx')].filter(
    existsSync,
  );
}
function imports(file) {
  const ast = parsed.get(file);
  if (!ast) return [];
  return ast.statements
    .filter(
      (node) =>
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier),
    )
    .flatMap((node) => resolveImport(file, node.moduleSpecifier.text));
}
function sharedReachable(file, visited = new Set()) {
  if (visited.has(file)) return false;
  visited.add(file);
  const normalized = file.replaceAll('\\', '/');
  if (normalized.endsWith('common/Screen.tsx') || normalized.endsWith('common/Scroll.tsx'))
    return true;
  return imports(file).some((dependency) => sharedReachable(dependency, visited));
}
function loadModule(name) {
  const output = ts.transpileModule(readFileSync(resolve(source, name), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const module = { exports: {} };
  new Function('exports', 'module', output)(module.exports, module);
  return module.exports;
}
const config = loadModule('navigation/route-config.ts');
const registered = new Set(['index', 'emergency/hub', ...Object.values(config).flat()]);
const routes = all.filter(
  (file) =>
    file.startsWith(resolve(source, 'app')) &&
    file.endsWith('.tsx') &&
    !/[/\\]_[^/\\]+\.tsx$/.test(file) &&
    !file.includes('+native-intent'),
);
const coverage = routes.map((file) => {
  const route = relative(resolve(source, 'app'), file)
    .replaceAll('\\', '/')
    .replace(/\.tsx$/, '');
  const text = readFileSync(file, 'utf8');
  const redirect = /\bRedirect\b/.test(text);
  const shared = sharedReachable(file);
  const owner = imports(file)
    .filter((dependency) => dependency.endsWith('.tsx') && !dependency.includes('/common/'))
    .map((dependency) => relative(root, dependency).replaceAll('\\', '/'));
  if (!shared && !redirect) errors.push(route + ': route bypasses the shared page/scroll system');
  if (
    !route.startsWith('(tabs)/') &&
    !route.startsWith('(auth)/') &&
    !route.startsWith('+') &&
    !registered.has(route)
  )
    errors.push(route + ': missing from the actual root screen registration');
  return {
    route,
    shared,
    redirect,
    owners: owner.length ? owner : [relative(root, file).replaceAll('\\', '/')],
    unavailable: /UnavailableScreen/.test(text),
  };
});
for (const route of registered)
  if (
    !routes.some(
      (entry) =>
        relative(resolve(source, 'app'), entry)
          .replaceAll('\\', '/')
          .replace(/\.tsx$/, '') === route,
    )
  )
    errors.push(route + ': registered screen does not exist');
if (process.argv.includes('--report')) {
  const report = [
    '# Mobile UI coverage',
    '',
    'Generated by `npm run ui:audit -- --report`. This is a source coverage audit; browser interaction results and device limits are recorded separately in the mobile README.',
    '',
    '| Route | UI ownership | Coverage |',
    '| --- | --- | --- |',
    ...coverage
      .sort((a, b) => a.route.localeCompare(b.route))
      .map(
        (entry) =>
          '| `' +
          entry.route +
          '` | ' +
          entry.owners.map((owner) => '`' + owner + '`').join(', ') +
          ' | ' +
          (entry.redirect
            ? 'Redirect'
            : entry.unavailable
              ? 'Shared unavailable state with navigation'
              : 'Shared UI, motion, scroll and keyboard policy') +
          ' |',
      ),
    '',
    'Native checkout and video use platform-specific components. Browser coverage checks their browser fallback; real payment and video behavior require native device validation.',
    '',
  ];
  writeFileSync(resolve(root, 'UI_COVERAGE.md'), report.join('\n'));
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    'UI audit passed: ' +
      coverage.length +
      ' routes, ' +
      counts.touchControls +
      ' shared controls, ' +
      counts.inputs +
      ' labeled input implementations. Every route uses the shared policy or redirects.',
  );

export { root, source, coverage, loadModule };
