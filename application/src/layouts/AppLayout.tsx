import styled from '@emotion/styled';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

import { useTranslation } from '../contexts/translation';

const MAIN_CONTENT_ID = 'main-content';

/** What the layout needs to render a navigation item; the shell owns the route table. */
export interface NavigationItem {
  key: string;
  navPath: string;
}

const SkipLink = styled.a`
  position: absolute;
  left: ${({ theme }) => theme.spacing.sm};
  top: -3rem;
  z-index: 1;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  border-radius: ${({ theme }) => theme.radii.sm};

  &:focus {
    top: ${({ theme }) => theme.spacing.sm};
  }
`;

const Banner = styled.header`
  padding: ${({ theme }) => theme.spacing.md};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.accentContrast};
`;

const ProductName = styled.span`
  font-size: 1.25rem;
  font-weight: 700;
`;

const NavigationList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm};
  margin: 0;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  list-style: none;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const NavigationLink = styled(NavLink)`
  display: inline-block;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.radii.sm};
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;

  &[aria-current='page'] {
    background: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accentContrast};
  }
`;

const Main = styled.main`
  padding: ${({ theme }) => theme.spacing.md};

  ${({ theme }) => theme.media.desktop} {
    max-width: ${({ theme }) => theme.breakpoints.desktop}px;
    margin: 0 auto;
    padding: ${({ theme }) => theme.spacing.xl};
  }
`;

/**
 * The global layout: a skip link ahead of everything focusable, then the banner,
 * navigation, and main landmarks every route shares.
 */
export function AppLayout({
  navigation,
  notice,
  children,
}: {
  navigation: readonly NavigationItem[];
  notice?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <>
      <SkipLink href={`#${MAIN_CONTENT_ID}`}>{t('layout.skipToContent')}</SkipLink>
      <Banner>
        <ProductName>{t('app.name')}</ProductName>
      </Banner>
      <nav aria-label={t('layout.primaryNavigation')}>
        <NavigationList>
          {navigation.map((item) => (
            <li key={item.key}>
              <NavigationLink to={item.navPath} end>
                {t(`routes.${item.key}.label`)}
              </NavigationLink>
            </li>
          ))}
        </NavigationList>
      </nav>
      {notice}
      <Main id={MAIN_CONTENT_ID} tabIndex={-1}>
        {children}
      </Main>
    </>
  );
}
