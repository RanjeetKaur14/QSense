/**
 * THE NAVIGATION CONTRACT.
 * OWNER: Role 3. Roles 1 and 4 build their screens against these param types.
 *
 * Rules:
 *   - Route params carry IDs only. Full objects live in AppStateContext.
 *   - Param keys are camelCase (frontend naming, §9). They are not wire fields.
 *   - Adding or renaming a route is a shared change: tell Roles 1 and 4 first.
 */

export type RootStackParamList = {
  /** Role 3 */
  Home: undefined;

  /** Role 1 — must call navigate('ServiceSelection', { centreId }) on pick. */
  CentreSelection: undefined;

  /** Role 1 — must call navigate('BeforeYouGo', { centreId, serviceId }) on pick. */
  ServiceSelection: { centreId: string };

  /** Role 3 */
  BeforeYouGo: { centreId: string; serviceId: string };

  /** Role 3 */
  TokenMode: { centreId: string; serviceId: string };

  /** Role 3 */
  TokenEntry: { centreId: string; serviceId: string };

  /** Role 3 */
  ETA: { centreId: string; serviceId: string; currentToken: number; userToken: number };

  /** Role 4 — Scenario B landing screen, reached from TokenMode with NO_TOKEN. */
  Trend: { centreId: string; serviceId: string };

  /** Role 4 — reachable from Home and from ServiceSelection. */
  CompareCentres: { serviceId: string };
};

export type ScreenName = keyof RootStackParamList;
