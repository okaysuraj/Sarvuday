# Web application

React (`19.3.1`), React Router (`7.18.8`), Tailwind CSS (`3.4.19`) and Vite (`8.4.4`) build the browser client. The API and Firebase (`13.5.1`) handle authentication; protected pages also check the current account role.

## Setup

Create `.env` with `VITE_API_BASE_URL` and the public Firebase web configuration:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

```bash
npm ci
npm run dev
```

The development server listens on port 5180. Configure the backend to allow that origin.

## Source layout

- `src/routes.js`: Lazy page imports, URLs and page-specific role requirements (including admin counsellor verification at `/admin/therapist-verification` and support request logs at `/admin/crisis-logs`).
- `src/layouts/`: Public and authenticated page shells.
- `src/pages/`: Route-level page composition.
- `src/components/`: Reusable feature views and UI components.
- `src/hooks/useApiData.js`: Cancelable data loading and retry behavior.
- `src/utils/axiosInstance.js`: API address, bearer headers and session handling; its named `api` export uses `src/utils/api.js`.
- `src/components/common/FormField.jsx`: Accessible field labels, help and validation messages.
- `src/components/common/DataState.jsx`: Shared loading, retry and configurable empty states.
- `src/utils/session.js`: Token decoding for navigation, role-based destinations and session clearing.
- `src/utils/onboarding.js`: Tab-scoped intake drafts and safe recovery from malformed saved JSON.
- `src/utils/healthMetrics.js`: Calculations using recorded wellbeing measurements.

## Check and build

```bash
npm run lint
npm run build
npm run preview
```

Vite writes the production app to `dist/`. Netlify uses [netlify.toml](netlify.toml) in this directory for build settings and browser-route fallbacks. In Netlify's build settings, set **Base directory** to `frontend`; the configuration runs `npm run build` and publishes `dist` relative to that directory. Configure production environment variables before building; Vite embeds public values in the bundle.

`netlify.toml` sets the production API to `https://sarvuday-backend.onrender.com`. Local development continues to use the address in `.env`.

The backend verifies token signatures and authorizes data access. Browser role checks only control navigation. Logging out clears the API session and intake draft even when Firebase sign-out fails.

From `mobile/`, `npm run check` also checks API contract freshness and mobile types. Regenerate `mobile/src/api/api-types.d.ts` with `npm run api:generate` in `mobile/` after changing FastAPI schemas.

ESLint uses `9.39.5` because `eslint-plugin-react` `7.37.5` supports ESLint up to v9. `eslint-plugin-react-hooks` `7.1.1` has `react-hooks/set-state-in-effect` disabled to preserve existing effect-based data loading without churning working screens. Tailwind CSS stays on `3.4.19` for parity with the mobile app's NativeWind v4 setup.
