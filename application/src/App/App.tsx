import { Global, ThemeProvider } from '@emotion/react';
import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { RepositoryProvider, browserConnectivityRepository } from '../contexts/repository';
import { TranslationProvider, useTranslation } from '../contexts/translation';
import { AppLayout } from '../layouts/AppLayout';
import { globalStyles } from '../styles/global';
import { theme } from '../styles/theme';
import { OfflineNotice } from './OfflineNotice';
import { RoutePlaceholder } from './RoutePlaceholder';
import { ROUTES } from './routes';

/** The document title is user-facing text, so it comes from the locale like any other string. */
function Shell() {
  const { t, language } = useTranslation();

  useEffect(() => {
    document.title = t('app.name');
    document.documentElement.lang = language;
  }, [t, language]);

  return (
    <AppLayout navigation={ROUTES} notice={<OfflineNotice />}>
      <Routes>
        {ROUTES.map((route) => (
          <Route key={route.key} path={route.path} element={<RoutePlaceholder routeKey={route.key} />} />
        ))}
      </Routes>
    </AppLayout>
  );
}

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <Global styles={globalStyles} />
      <TranslationProvider>
        <RepositoryProvider repositories={{ connectivity: browserConnectivityRepository }}>
          <BrowserRouter>
            <Shell />
          </BrowserRouter>
        </RepositoryProvider>
      </TranslationProvider>
    </ThemeProvider>
  );
}
