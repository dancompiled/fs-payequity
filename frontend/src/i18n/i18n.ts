import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import deCommon from './locales/de/common.json';
import deDashboard from './locales/de/dashboard.json';
import deEmployees from './locales/de/employees.json';
import deAudit from './locales/de/audit.json';
import deReports from './locales/de/reports.json';
import deJobArchitecture from './locales/de/jobArchitecture.json';
import deWizard from './locales/de/wizard.json';
import deAuth from './locales/de/auth.json';

import enCommon from './locales/en/common.json';
import enDashboard from './locales/en/dashboard.json';
import enEmployees from './locales/en/employees.json';
import enAudit from './locales/en/audit.json';
import enReports from './locales/en/reports.json';
import enJobArchitecture from './locales/en/jobArchitecture.json';
import enWizard from './locales/en/wizard.json';
import enAuth from './locales/en/auth.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      de: {
        common: deCommon,
        dashboard: deDashboard,
        employees: deEmployees,
        audit: deAudit,
        reports: deReports,
        jobArchitecture: deJobArchitecture,
        wizard: deWizard,
        auth: deAuth,
      },
      en: {
        common: enCommon,
        dashboard: enDashboard,
        employees: enEmployees,
        audit: enAudit,
        reports: enReports,
        jobArchitecture: enJobArchitecture,
        wizard: enWizard,
        auth: enAuth,
      },
    },
    fallbackLng: 'de',
    defaultNS: 'common',
    ns: ['common', 'dashboard', 'employees', 'audit', 'reports', 'jobArchitecture', 'wizard', 'auth'],
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'i18n_language',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
