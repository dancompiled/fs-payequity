import { DateTime } from 'luxon';

const localeMap: Record<string, string> = {
  de: 'de-DE',
  en: 'en-GB',
};

function resolveLocale(locale: string): string {
  return localeMap[locale] || localeMap.de;
}

export function formatDate(
  date: string | Date,
  locale: string,
  format: 'long' | 'short' | 'datetime' = 'long'
): string {
  const resolved = resolveLocale(locale);
  const dt = typeof date === 'string' ? DateTime.fromISO(date) : DateTime.fromJSDate(date);

  if (!dt.isValid) return '';

  switch (format) {
    case 'long':
      return dt.setLocale(resolved).toLocaleString(DateTime.DATE_FULL);
    case 'short':
      return dt.setLocale(resolved).toLocaleString(DateTime.DATE_SHORT);
    case 'datetime':
      return dt.setLocale(resolved).toLocaleString(DateTime.DATETIME_SHORT);
    default:
      return dt.setLocale(resolved).toLocaleString(DateTime.DATE_FULL);
  }
}

export function formatCurrency(value: number, locale: string): string {
  const resolved = resolveLocale(locale);
  return new Intl.NumberFormat(resolved, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(
  value: number,
  locale: string,
  options?: Intl.NumberFormatOptions
): string {
  const resolved = resolveLocale(locale);
  return new Intl.NumberFormat(resolved, options).format(value);
}

export function formatPercent(
  value: number,
  locale: string,
  decimals: number = 1
): string {
  const resolved = resolveLocale(locale);
  return new Intl.NumberFormat(resolved, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
}
