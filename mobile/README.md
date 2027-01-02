# Q-Sense Mobile — Role 3

The citizen app shell, the shared frontend infrastructure, and the
**"I already have a token"** journey (Scenario A).

Built against the Master Project Specification. No contract was changed.

---

## 1. Files created

**Project config**

| File | Purpose |
|---|---|
| `package.json` | dependencies and scripts |
| `app.json` | Expo config, Android package, dark UI, `extra.apiBaseUrl` |
| `tsconfig.json` | strict TypeScript, `@/*` path alias |
| `babel.config.js` | Expo preset + module-resolver for `@/*` |
| `index.ts` / `App.tsx` | entry point and provider tree |
| `.env.example` | environment variables |

**Shared infrastructure (Roles 1 and 4 import all of this)**

| File | Purpose |
|---|---|
| `types/api.ts` | `ReportStatus`, `Trend`, `Recommendation`, `ErrorCode`, `TokenMode`, error envelope |
| `types/centre.ts` `types/service.ts` `types/report.ts` `types/eta.ts` `types/prediction.ts` | wire DTOs (snake_case) + app types (camelCase) |
| `types/location.ts` | `UserLocation`, `LocationState` — **interface only**, Role 1 implements |
| `constants/config.ts` | `API_BASE_URL`, `API_PREFIX`, `USE_MOCKS`, timeouts, `TOKEN_MODE` |
| `constants/theme.ts` | colours, type scale, spacing |
| `constants/errorMessages.ts` | user-facing copy for every §29 code |
| `api/client.ts` | the only HTTP client; `/api/v1` prefix, §28 error parsing, timeout |
| `api/mapping.ts` | the only place snake_case meets camelCase |
| `api/centres.ts` `api/services.ts` `api/reports.ts` `api/predictions.ts` | endpoint wrappers |
| `mocks/data.ts` `mocks/index.ts` | contract-exact mock backend |
| `state/AppStateContext.tsx` | §37 journey state |
| `state/LocationContext.tsx` | location provider shell — **Role 1 fills the body** |
| `hooks/useAsync.ts` | one loading/error/data hook for everyone |
| `hooks/useCentres.ts` `hooks/useService.ts` `hooks/useEta.ts` | typed data hooks |
| `components/*` | `Screen`, `Card`, `Button`, `Eyebrow`, `TrendBadge`, `ConfidenceBar`, `TokenBoard`, `LoadingView`, `ErrorView`, `EmptyView` |
| `navigation/types.ts` | **the navigation contract** |
| `navigation/RootNavigator.tsx` | all 9 screens registered |

**Role 3 screens**

`screens/HomeScreen.tsx`, `BeforeYouGoScreen.tsx`, `TokenModeScreen.tsx`,
`TokenEntryScreen.tsx`, `ETAScreen.tsx`

**Placeholders — other roles replace these**

`screens/placeholders/CentreSelectionScreen.tsx` (Role 1),
`ServiceSelectionScreen.tsx` (Role 1), `TrendScreen.tsx` (Role 4),
`CompareCentresScreen.tsx` (Role 4), plus `placeholders/_README.md`.

## 2. Files modified

None. This is the initial mobile module.

## 3. Dependencies

```
expo ~51.0.28              react-native 0.74.5        react 18.2.0
@react-navigation/native ^6.1.17
@react-navigation/native-stack ^6.9.26
react-native-screens 3.31.1
react-native-safe-area-context 4.10.5
expo-constants ~16.0.2
expo-status-bar ~1.12.1
dev: typescript ~5.3.3, @types/react ~18.2.79, babel-plugin-module-resolver ^5.0.2
```

**Role 1 will need to add `expo-location`** when implementing `LocationProvider`.
Nobody else should add an HTTP or state library.

## 4. Environment variables

| Variable | Default | Notes |
|---|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | `http://192.168.1.5:8000` | Role 2's FastAPI server. **Must be a LAN IP** — `localhost` is the phone, not the laptop. |
| `EXPO_PUBLIC_USE_MOCKS` | `true` | Set `false` once the backend runs. |

Either set these, or edit `expo.extra` in `app.json`. `constants/config.ts` reads
env first, then `app.json`. Nothing else reads them.

## 5. APIs

**Created:** none. Role 3 ships no backend.

**Consumed:**

| Endpoint | Owner | Used by |
|---|---|---|
| `GET /api/v1/centres` | Role 1 | `listCentres()` |
| `GET /api/v1/centres/nearby` | Role 1 | `listNearbyCentres()` |
| `GET /api/v1/centres/{centre_id}` | Role 1 | `getCentre()` → BeforeYouGo |
| `GET /api/v1/services/{service_id}` | Role 1 | `getService()` → BeforeYouGo |
| `POST /api/v1/reports` | Role 2 | `submitReport()` → TokenEntry |
| `GET /api/v1/eta/{centre_id}/{service_id}` | Role 2 | `getEta()` → ETAScreen |
| `GET /api/v1/trend/{centre_id}/{service_id}` | Role 4 | `getTrend()` — wrapper only, Role 4 uses it |
| `GET /api/v1/compare` | Role 4 | `compareCentres()` — wrapper only |

## 6. Database tables

**Owned: none. Touched: none.** All persistence sits behind Roles 1 and 2's endpoints.

## 7. The navigation contract

Defined in `navigation/types.ts`. Roles 1 and 4 build against exactly this:

```ts
Home:             undefined
CentreSelection:  undefined                                  // Role 1
ServiceSelection: { centreId }                               // Role 1
BeforeYouGo:      { centreId, serviceId }                    // Role 3
TokenMode:        { centreId, serviceId }                    // Role 3
TokenEntry:       { centreId, serviceId }                    // Role 3
ETA:              { centreId, serviceId, currentToken, userToken }  // Role 3
Trend:            { centreId, serviceId }                    // Role 4
CompareCentres:   { serviceId }                              // Role 4
```

Route params carry IDs only; full objects live in `AppStateContext`.
Param keys are camelCase — they are frontend names, not wire fields.

**Role 1 must call:**
`navigation.navigate('ServiceSelection', { centreId })` on centre pick, and
`navigation.navigate('BeforeYouGo', { centreId, serviceId })` on service pick.

**Role 4 receives:** `Trend` from TokenMode's NO_TOKEN branch, and
`CompareCentres` from ETAScreen and (optionally) their own entry points.

## 8. Setup and run

```bash
cd mobile
npm install
npx expo start          # add --tunnel if the phone is on a different network
```

Then open **Expo Go** on the Android phone and scan the QR code. Phone and
laptop must be on the same Wi-Fi unless you use `--tunnel`.

```bash
npm run typecheck       # tsc --noEmit — currently clean
```

**Android APK** (when the demo is closer):

```bash
npm install -g eas-cli
eas build -p android --profile preview
```

## 9. Testing

**Runs today with zero backend.** `USE_MOCKS` defaults to `true`.

Walk the Scenario A demo:

1. Home → **Find a centre**
2. Aadhaar Centre - Sector 18 → New Aadhaar
3. Before you go — documents and hours come from the service record, nothing hardcoded
4. **I'm ready** → **Yes, I have a slip**
5. Current token `145`, your token `158`
6. **Check my wait** → ETA screen shows **20–27 min**, STABLE, 82% confidence

Error paths worth showing an examiner:

| Path | How to trigger |
|---|---|
| `INVALID_LOCATION` | Submit with location off — the mock rejects a 0,0 fix, screen offers "Show the wait anyway" |
| `SERVICE_NOT_FOUND` | `getService('does_not_exist')` |
| `NO_QUEUE_DATA` | Any service with no ETA fixture |
| `NETWORK_ERROR` | `USE_MOCKS=false` with the backend down |

The mapping and mock layers were smoke-tested end to end; the mock ETA path
returns the specification's own Demo 2 figures.

## 10. Assumptions

Three things the specification leaves undefined. Each was resolved the smallest
compatible way, and each needs a one-line confirmation, not a redesign.

1. **`GET /centres/{centre_id}` response shape.** Assumed the §11 centre object
   plus `"services": [ ...full §12 service objects ]`. If Role 1 returns service
   IDs only, BeforeYouGo needs an extra round trip — tell me and I'll adjust the
   wrapper, not the contract.
2. **`opening_time` / `closing_time`.** In the §11 model, absent from the §26
   list example. Typed optional; BeforeYouGo shows "Not published" when missing.
   Role 1 should return them on centre detail.
3. **Rejected report, then ETA.** §21 puts SUBMIT before the ETA engine, so
   TokenEntry POSTs first and navigates on `VALID`. On any other status it shows
   the reason and offers "Show the wait anyway", because `GET /eta` takes the
   tokens explicitly and is a separate endpoint. Role 2 may prefer a hard stop —
   one line changes it.

Also assumed: `nearby` returns the same centre shape as the list (`distance_km`
typed optional), and mock ETA values are **fixtures, never computed** — nothing
in this module derives a wait, a rate, a trend or a recommendation.

## 11. Blockers

**For Role 1**
- Implement `LocationProvider` in `state/LocationContext.tsx`. Replace only the
  code between the two marked comments. Keep `LocationState` as it is —
  TokenEntry and Role 4's compare screen both read it. Add `expo-location`.
- Replace the two placeholder screens. Move them into `screens/`, update the
  import in `RootNavigator.tsx`, keep the route names.
- Confirm assumptions 1 and 2 above.
- **Until location lands, every report submits `latitude: 0, longitude: 0` and
  is rejected as `INVALID_LOCATION`.** This is the single biggest blocker on the
  Scenario A demo.

**For Role 2**
- Confirm the report-rejection shape: is a non-VALID status a 200 with
  `{"report_id", "status"}`, or a 4xx with the §28 envelope? Both are handled
  right now; I want to delete the branch I don't need.
- Confirm `trend` and `confidence` are always present on the ETA response.
- Give me a LAN-reachable base URL.

**For Role 4**
- Replace `TrendScreen` and `CompareCentresScreen`. `getTrend()`,
  `compareCentres()`, the `TrendForecast` and `Comparison` types, `TrendBadge`
  and `ConfidenceBar` are all ready.
- `api/predictions.ts` is shared — tell me before editing it.

**For everyone**
- Do not add a second API client, navigator, type system, state store or error
  handler. If something is missing from the shared layer, ask and I'll add it there.
