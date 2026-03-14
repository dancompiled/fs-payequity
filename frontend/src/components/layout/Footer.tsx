import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-border bg-card py-4">
      <div className="container text-center text-sm text-muted-foreground">
        {t('footer')}
      </div>
    </footer>
  );
}
