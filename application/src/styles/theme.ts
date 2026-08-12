/**
 * The shell's design tokens. Components read these instead of literal colours, spacing,
 * or breakpoints, so a token change lands in one place. `DESIGN.md` documents the contract.
 */

export const breakpoints = {
  /** Mobile floor of the supported client baseline. */
  mobile: 360,
  /** Desktop reference width of the supported client baseline. */
  desktop: 1280,
} as const;

export const theme = {
  breakpoints,
  /** Media queries derived from the baseline, so call sites never inline a pixel value. */
  media: {
    desktop: `@media (min-width: ${breakpoints.desktop}px)`,
  },
  colors: {
    background: '#d4cadb',
    surface: '#f7f4f9',
    text: '#241d29',
    muted: '#4f4358',
    accent: '#745b87',
    accentContrast: '#ffffff',
    focus: '#3f2f4b',
    noticeBackground: '#7b4152',
    noticeText: '#ffffff',
    border: '#7d6c8a',
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
  },
  radii: {
    sm: '0.25rem',
    md: '0.5rem',
  },
  fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
} as const;

export type AppTheme = typeof theme;

declare module '@emotion/react' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface Theme extends AppTheme {}
}
