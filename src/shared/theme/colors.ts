/**
 * SnapFloat Color Palette
 * Dark theme — all components must consume from this file.
 */
export const colors = {
  background: '#0D0D0D',
  surface: '#1A1A1A',
  surfaceElevated: '#242424',
  border: '#2E2E2E',
  primary: '#00D4AA',
  primaryGlow: '#00D4AA33',
  primaryDim: '#00D4AA66',
  danger: '#FF4757',
  textPrimary: '#F0F0F0',
  textSecondary: '#888888',
  textDisabled: '#444444',
  toggleActive: '#00C896',
  toggleInactive: '#3A3A3A',
  overlay: 'rgba(0,0,0,0.85)',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export type ColorKey = keyof typeof colors;
