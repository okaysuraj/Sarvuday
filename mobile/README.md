# Mobile application

Expo SDK `58.0.7` and React Native `0.88.2` (React `19.3.0`, Expo Router `58.0.x`, TypeScript `6.0.3`, NativeWind `4.2.7`, Tailwind CSS `3.4.19`) power the Android and iOS client. Both platforms use the shared FastAPI backend.

> **Version pins:** Expo is pinned to `58.0.7` as requested (with React Native `0.88.2` stable for clean peer resolution with `@daily-co/react-native-webrtc`). `npx expo install --check` reports newer SDK 58 patch releases (`~58.1.4`) when checking against the live SDK 58 manifest. TypeScript stays on `~6.0.3` because TypeScript 7.x removed the legacy root JS compiler API used by `scripts/audit-ui.mjs`, and Tailwind CSS stays on `3.4.19` for NativeWind v4 compatibility.

## Setup

Use Node.js 22.13 or later. Create `.env` with an API address reachable from the phone and the public Firebase application configuration:

```dotenv
EXPO_PUBLIC_API_URL=https://your-api-host.example
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

```bash
npm ci
npm start
```

Daily video and Stripe payments contain native code. Use a native development build for those features, for example `npx expo run:android`. Production settings belong in `app.json` and `eas.json`.

The EAS production profile sets `EXPO_PUBLIC_API_URL` to `https://sarvuday-backend.onrender.com`. Development and preview profiles use their own environment settings.

## Source layout

- `src/app/`: Canonical Expo Router URLs, layouts and access guards.
- `src/navigation/legacy-routes.ts`: Central redirects for retired URLs. `+native-intent.tsx` handles native links; `+not-found.tsx` handles unmatched navigation. Query values and session IDs are preserved. New links should use canonical routes.
- `src/components/screens/`: Shared administration, tracking, directory, payment and exercise views.
- `PatientRecords.tsx`, `SupportGroups.tsx`, `StressTriggers.tsx`: Separate counsellor records, community groups and journal summaries by feature.
- `src/components/dashboard/`: Patient, therapist and administrator dashboards.
- `src/components/booking/`, `calls/`, `chat/`: Booking, platform payments, video and messaging flows.
- `src/components/common/Screen.tsx`: Shared page, action, card and request-state UI.
- `src/api/`: Authenticated request transport and feature operations using `src/api/contract.ts` and generated backend types in `src/api/api-types.d.ts`.
- `src/store/authStore.ts`: Authentication state and platform-appropriate persistence.
- `src/hooks/use-api-resource.ts`: Focus-aware data loading, cancellation and retry.

Profile requests select the API route for the current account role. Assessment submissions use the backend's `responses` request field and display its `final_score`, `max_score` and `result` fields. The API validates answers against the published catalog before saving scores.

Files ending in `.native.ts` or `.native.tsx` provide device implementations. Their plain `.ts` or `.tsx` siblings provide browser fallbacks. Keep both when changing Firebase, payments or calls.

## Mobile design

`src/design/theme.tsx` owns the light and dark palettes and accessibility preferences. It supplies the semantic NativeWind colors used throughout the app; use these tokens instead of hardcoded surfaces or text colors. The system font, large page titles, grouped surfaces and teal actions follow the local Apple design skill.

Use `Screen` for safe areas, page headings, keyboard handling and scroll clearance. `Touch` provides immediate press feedback with an interruptible, critically damped spring. Reduced motion removes that scale response; reduced transparency and increased contrast use solid navigation surfaces. Expo BlurView supplies frosted navigation on iOS and web, with solid surfaces on Android.

The five main tabs are Today, Care, Messages, Community and You. Appointments are available from Care, Today and You. Reuse the shared journal composer and community feed for their alternate routes so the same task behaves consistently wherever it is opened.

All your tools, in You, provides role-specific access to the rest of the application. Features without backend support retain a clear unavailable state and a useful alternative; they do not show working-looking controls that silently discard changes.

`AppScroll` and `AppList` own native momentum, keyboard dismissal, safe-area clearance and repeated-tab scroll-to-top. `Screen` keeps content under the floating toolbar, collapses the large title into the toolbar on scroll, and moves action footers into the scroll content on short screens or at larger native text sizes. Progress indicators animate with interruptible springs, and step changes use a short cross-fade. New messages do not force a conversation to the bottom while someone is reading older messages.

The care context forms save the supported profile fields, thought reflections save to the journal, and every role's management views use the same controls. `route-config.ts` registers actual Expo Router screen names, including directories without layouts.

## UI verification

`npm run ui:audit` checks every UI route, reachable shared components, labeled inputs, actual navigator registrations, and controls without actions. It rejects raw touch or scroll implementations outside the shared components. `npm run ui:audit -- --report` refreshes [the route coverage table](UI_COVERAGE.md).

For browser verification, run `npm run web -- --port 8081` in one terminal and `npm run ui:review` in another. The review uses Playwright with installed Chrome/Edge on Windows, or its Chromium browser elsewhere (`npx playwright install chromium`). Set `UI_BROWSER_PATH` for another browser executable or `UI_REVIEW_URL` for another local server address.

The browser review visits every route across signed-out, patient, therapist and administrator states, tests narrow/dark/larger-text layouts, and exercises important save, retry, selection and scroll flows. All API and chat traffic is mocked; it does not create real accounts, send messages, charge payments, or update production data. Screenshots and the JSON report are saved in `test-results/ui/` and are ignored by Git. `--interactions-only` runs just the focused interaction checks.

Physical-device validation is still required for native keyboard and back gestures, camera/microphone and Daily media, Stripe's native payment sheet, and frame pacing. Successful exports and browser results do not establish those hardware behaviors.

## Check and export

From `mobile/`, `npm run check` verifies API contract freshness, the web build and mobile types. Use `npm run check:full` for all-platform exports, and `npm run api:generate` after changing backend schemas.

```bash
npm run typecheck
npm run export:android
npm run export:ios
```

Exports go into `dist/android` and `dist/ios`. Use EAS for signed store builds. The optional `npm run web` command runs the Expo browser client; the separate `frontend/` directory contains the main web application.

Refer to the [Expo SDK 58 documentation](https://docs.expo.dev/versions/v58.0.0/) when changing native configuration or framework APIs.
