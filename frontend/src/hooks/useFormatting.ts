import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  formatDate as fmtDate,
  formatCurrency as fmtCurrency,
  formatNumber as fmtNumber,
  formatPercent as fmtPercent,
} from '@/lib/formatters';

export function useFormatting() {
  const { i18n } = useTranslation();
  const locale = i18n.language;

  const formatDate = useCallback(
    (date: string | Date, format: 'long' | 'short' | 'datetime' = 'long') =>
      fmtDate(date, locale, format),
    [locale]
  );

  const formatCurrency = useCallback(
    (value: number) => fmtCurrency(value, locale),
    [locale]
  );

  const formatNumber = useCallback(
    (value: number, options?: Intl.NumberFormatOptions) =>
      fmtNumber(value, locale, options),
    [locale]
  );

  const formatPercent = useCallback(
    (value: number, decimals?: number) => fmtPercent(value, locale, decimals),
    [locale]
  );

  return { formatDate, formatCurrency, formatNumber, formatPercent, locale };
}
