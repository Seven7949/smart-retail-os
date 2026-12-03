import { Platform } from 'react-native';

export const colors = {
  bg: '#FAFAFA',
  card: '#FFFFFF',
  raised: '#F4F4F5',
  ink: '#171717',
  inkSoft: '#525252',
  muted: '#737373',
  line: '#EBEBEB',
  primary: '#0F766E',
  primaryDark: '#0B5B55',
  primarySoft: '#E3F1EF',
  /** Marigold: only inside the forecast/festival moments, never in the chrome. */
  accent: '#B45309',
  accentSoft: '#FDF3E7',
  danger: '#C62828',
  dangerSoft: '#FCE8E8',
  success: '#15803D',
  successSoft: '#E2F5E8',
  info: '#1D4ED8',
  infoSoft: '#E5ECFD',
  overlay: 'rgba(15, 23, 42, 0.45)',
} as const;

export type Tone = 'primary' | 'accent' | 'danger' | 'success' | 'info' | 'neutral';

export const toneColors: Record<Tone, { fg: string; bg: string }> = {
  primary: { fg: colors.primary, bg: colors.primarySoft },
  accent: { fg: colors.accent, bg: colors.accentSoft },
  danger: { fg: colors.danger, bg: colors.dangerSoft },
  success: { fg: colors.success, bg: colors.successSoft },
  info: { fg: colors.info, bg: colors.infoSoft },
  neutral: { fg: colors.inkSoft, bg: colors.raised },
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 14, lg: 20, pill: 999 } as const;

export const type = {
  display: { fontSize: 28, fontWeight: '600' as const, letterSpacing: -0.4, color: colors.ink },
  title: { fontSize: 20, fontWeight: '600' as const, letterSpacing: -0.2, color: colors.ink },
  heading: { fontSize: 16, fontWeight: '600' as const, color: colors.ink },
  body: { fontSize: 15, fontWeight: '400' as const, color: colors.ink },
  bodyStrong: { fontSize: 15, fontWeight: '500' as const, color: colors.ink },
  small: { fontSize: 13, fontWeight: '400' as const, color: colors.muted },
  label: { fontSize: 13, fontWeight: '500' as const, color: colors.inkSoft },
  mono: { fontFamily: 'monospace', fontSize: 12, color: colors.muted },
  number: { fontVariant: ['tabular-nums' as const] },
};

export const shadow = Platform.select({
  android: { elevation: 1 },
  default: { shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
});

/** One easing curve and a few durations for the whole app (unslop motion tokens). */
export const motion = { press: 140, enter: 240 } as const;
