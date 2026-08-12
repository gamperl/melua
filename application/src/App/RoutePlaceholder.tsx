import styled from '@emotion/styled';

import { useTranslation } from '../contexts/translation';

const Heading = styled.h1`
  margin: 0 0 ${({ theme }) => theme.spacing.md};
  font-size: 1.5rem;
`;

const EmptyState = styled.p`
  margin: 0;
  padding: ${({ theme }) => theme.spacing.lg};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.muted};
`;

/**
 * A feature area that PLAN-0003 through PLAN-0009 will own. Until then it renders its own
 * heading and the documented empty state, never fabricated content.
 */
export function RoutePlaceholder({ routeKey }: { routeKey: string }) {
  const { t } = useTranslation();

  return (
    <>
      <Heading>{t(`routes.${routeKey}.label`)}</Heading>
      <EmptyState>{t('layout.emptyState')}</EmptyState>
    </>
  );
}
