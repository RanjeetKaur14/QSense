/**
 * Q-Sense visual language.
 * OWNER: Role 3. Roles 1 and 4 import from here so all screens match.
 *
 * REDESIGNED 2026-08-23: the previous direction (near-black background,
 * one bright amber accent, monospace numerals) was, on reflection, just
 * the generic "dark app with a neon accent" look — a template, not a
 * choice made for this subject. This direction instead comes from the
 * actual physical object at the centre of Q-Sense's world: the register
 * book and rubber ink stamp used at an Indian government service
 * counter, not an LED display board. The one accent is a stamp-ink
 * violet (a genuinely common ink-pad colour on Indian government forms
 * and chalans), not a generic UI-kit brand colour. Numerals use the
 * same normal system type as everything else — elegant, not a
 * typewriter effect — set a little bolder where a number is the point.
 */

export const colors = {
  bg: '#E7E4D6',
  surface: '#F2F0E6',
  surfaceRaised: '#FBFAF3',
  border: '#C9C4AF',
  borderStrong: '#A79F84',

  text: '#241E1A',
  textMuted: '#5C5548',
  textFaint: '#8B8371',

  /** The one accent. Reserved for live numbers and the primary action. */
  stamp: '#5B3A6B',
  stampDim: '#8C6D99',
  onStamp: '#FBFAF3',

  increasing: '#A6432F',
  decreasing: '#3F6B5C',
  stable: '#3B5B7A',
  unknown: '#8B8371',

  danger: '#A6432F',
  success: '#3F6B5C',
} as const;

export const type = {
  /** Uppercase micro-label above a value. Structure, not decoration. */
  eyebrow: { fontSize: 11, letterSpacing: 1.3, fontWeight: '600' as const },
  title: { fontSize: 26, fontWeight: '700' as const, letterSpacing: -0.2 },
  heading: { fontSize: 19, fontWeight: '600' as const, letterSpacing: -0.1 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  small: { fontSize: 13, fontWeight: '400' as const, lineHeight: 19 },
  /** Token and minute figures — normal system type, set bolder, not a
   * display or monospace face. The number should read as confident,
   * not stylised. */
  numeral: { fontSize: 30, fontWeight: '600' as const, letterSpacing: -0.3 },
  numeralLarge: { fontSize: 46, fontWeight: '700' as const, letterSpacing: -0.5 },
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 36 } as const;

export const radius = { sm: 6, md: 10, lg: 14, pill: 999 } as const;
