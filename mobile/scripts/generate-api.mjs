// FastAPI is the source of truth; mobile consumes this generated TypeScript contract.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import openapiTS, { astToString } from 'openapi-typescript';
import { backend, mobile, python, run } from './tooling.mjs';

export async function generateApi({ check = false } = {}) {
  const schema = JSON.parse(
    run(python, ['-m', 'scripts.export_openapi'], {
      cwd: backend,
      stdio: ['ignore', 'pipe', 'inherit'],
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024,
    }),
  );
  const content =
    '// Generated from FastAPI. Run npm run api:generate in mobile/; do not edit by hand.\n' +
    astToString(await openapiTS(schema, { alphabetize: true, defaultNonNullable: false }));
  const destination = resolve(mobile, 'src/api/api-types.d.ts');
  if (check) {
    if (readFileSync(destination, 'utf8') !== content) {
      throw new Error(
        'The API contract changed. Run npm run api:generate in mobile/ and commit the result.',
      );
    }
  } else {
    mkdirSync(resolve(mobile, 'src/api'), { recursive: true });
    writeFileSync(destination, content);
  }
  console.log(check ? 'API contract is current.' : 'Generated mobile/src/api/api-types.d.ts.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await generateApi({ check: process.argv.includes('--check') });
}
