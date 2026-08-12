import { css } from '@emotion/react';

import { theme } from './theme';

/**
 * Baseline document styles. Overflow is not clipped here: the shell has to fit the 360 px
 * mobile floor on its own, and hiding overflow would mask a layout defect.
 */
export const globalStyles = css`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html,
  body {
    margin: 0;
    padding: 0;
    background: ${theme.colors.background};
    color: ${theme.colors.text};
    font-family: ${theme.fontFamily};
    line-height: 1.5;
  }

  :focus-visible {
    outline: 3px solid ${theme.colors.focus};
    outline-offset: 2px;
  }
`;
