import styled from '@emotion/styled';
import { useEffect, useState } from 'react';

import { useRepositories } from '../contexts/repository';
import { useTranslation } from '../contexts/translation';

const Notice = styled.p`
  margin: 0;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  background: ${({ theme }) => theme.colors.noticeBackground};
  color: ${({ theme }) => theme.colors.noticeText};
`;

/**
 * The application's own offline state. Because the service worker serves the cached shell,
 * a reload without network reaches this notice instead of the browser's network error page.
 */
export function OfflineNotice() {
  const { connectivity } = useRepositories();
  const { t } = useTranslation();
  const [online, setOnline] = useState(() => connectivity.isOnline());

  useEffect(() => {
    let active = true;
    const unsubscribe = connectivity.subscribe(setOnline);
    void connectivity.probe().then((reachable) => {
      if (active) setOnline(reachable);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [connectivity]);

  if (online) return null;

  return <Notice role="status">{t('layout.offline')}</Notice>;
}
