// Types for the criteria/sub-criteria evaluation system

export interface SubCriterion {
  id: string;
  name: string;
  description: string;
  isLegal: boolean; // Gesetzlich vorgeschrieben = kann nicht gelöscht werden
  isEditable: boolean; // Kann bearbeitet werden
}

export interface CriteriaDimension {
  id: 'skills' | 'effort' | 'responsibility' | 'workingConditions';
  name: string;
  description: string;
  subCriteria: SubCriterion[];
  levels: CriteriaLevel[];
}

export interface CriteriaLevel {
  level: number;
  title: string;
  description: string;
}

export interface SubCriterionEvaluation {
  subCriterionId: string;
  value: number; // 1-5
  evaluatedBy?: string;
  evaluatedAt?: Date;
}

export interface DimensionEvaluation {
  dimensionId: 'skills' | 'effort' | 'responsibility' | 'workingConditions';
  subCriteriaEvaluations: SubCriterionEvaluation[];
  averageScore: number;
}

export interface FullRequirementsProfile {
  jobFamily: string;
  jobLevel: string;
  description?: string;
  evaluations: DimensionEvaluation[];
  totalScore: number;
  lastUpdated?: Date;
  updatedBy?: string;
  pendingManagerReview?: boolean;
}

export interface ManagerReviewRequest {
  id: string;
  profileId: string;
  jobFamily: string;
  jobLevel: string;
  managerEmail: string;
  sentAt: Date;
  status: 'pending' | 'completed' | 'expired';
  completedAt?: Date;
}

// Initial criteria dimensions based on EU Directive
// All sub-criteria are optional - there are no legally required sub-categories
export const defaultCriteriaDimensions: CriteriaDimension[] = [
  {
    id: 'skills',
    name: 'Kompetenzen',
    description: 'Erforderliche fachliche, methodische und soziale Kompetenzen zur Ausübung der Tätigkeit.',
    subCriteria: [
      { id: 's1', name: 'Fachliche Qualifikation', description: 'Erforderliche Ausbildung und Zertifizierungen', isLegal: false, isEditable: true },
      { id: 's2', name: 'Berufserfahrung', description: 'Jahre relevanter Berufserfahrung', isLegal: false, isEditable: true },
      { id: 's3', name: 'Sprachkenntnisse', description: 'Erforderliche Sprachkenntnisse', isLegal: false, isEditable: true },
      { id: 's4', name: 'IT-Kenntnisse', description: 'Technische Fähigkeiten und Softwarekenntnisse', isLegal: false, isEditable: true },
    ],
    levels: [
      { level: 1, title: 'Elementare Kompetenzen', description: 'Die Tätigkeit erfordert einfache Kenntnisse und Fertigkeiten, die nach kurzer Einweisung erlernt werden können.' },
      { level: 2, title: 'Grundlegende Fachkompetenzen', description: 'Die Tätigkeit setzt grundlegende fachliche Kenntnisse und Fähigkeiten voraus, die durch Ausbildung oder erste Berufserfahrung erworben werden.' },
      { level: 3, title: 'Vertiefte Fachkompetenzen', description: 'Die Tätigkeit erfordert fundierte Fachkenntnisse, methodisches Vorgehen und relevante Berufserfahrung zur selbstständigen Bearbeitung anspruchsvollerer Aufgaben.' },
      { level: 4, title: 'Komplexe bzw. spezialisierte Kompetenzen', description: 'Die Tätigkeit verlangt umfassende oder spezialisierte Fachkompetenz, analytisches Denken sowie die Fähigkeit, komplexe Sachverhalte zu bewerten und Lösungen zu entwickeln.' },
      { level: 5, title: 'Übergreifende / strategische Kompetenzen', description: 'Die Tätigkeit erfordert hochspezialisierte, konzeptionelle oder strategische Kompetenzen mit organisationsweiter Wirkung.' },
    ],
  },
  {
    id: 'effort',
    name: 'Belastung',
    description: 'Regelmäßige körperliche, geistige und psychische Beanspruchung durch die Tätigkeit.',
    subCriteria: [
      { id: 'e1', name: 'Physische Belastung', description: 'Körperliche Anforderungen der Tätigkeit', isLegal: false, isEditable: true },
      { id: 'e2', name: 'Psychische Belastung', description: 'Mentale Anforderungen und Stresslevel', isLegal: false, isEditable: true },
      { id: 'e3', name: 'Arbeitsintensität', description: 'Arbeitstempo und Deadlines', isLegal: false, isEditable: true },
    ],
    levels: [
      { level: 1, title: 'Sehr geringe Belastung', description: 'Die Tätigkeit ist überwiegend gleichförmig, gut planbar und mit minimaler körperlicher oder psychischer Beanspruchung verbunden.' },
      { level: 2, title: 'Geringe bis mittlere Belastung', description: 'Die Tätigkeit erfordert anhaltende Aufmerksamkeit oder zeitweise Mehrbelastung, bleibt jedoch insgesamt gut steuerbar.' },
      { level: 3, title: 'Mittlere Belastung', description: 'Die Tätigkeit ist regelmäßig mit erhöhten geistigen, emotionalen oder körperlichen Anforderungen verbunden, z. B. durch Zeitdruck oder anspruchsvolle Interaktionen.' },
      { level: 4, title: 'Hohe Belastung', description: 'Die Tätigkeit geht häufig mit hoher Beanspruchung einher, etwa durch komplexe Entscheidungen, hohe Verantwortung oder intensive Belastungssituationen.' },
      { level: 5, title: 'Sehr hohe Belastung', description: 'Die Tätigkeit ist dauerhaft mit außergewöhnlich hoher physischer oder psychischer Belastung verbunden und erfordert besondere Belastbarkeit.' },
    ],
  },
  {
    id: 'responsibility',
    name: 'Verantwortung',
    description: 'Umfang der Verantwortung für Aufgaben, Entscheidungen, Menschen, Ressourcen und Ergebnisse.',
    subCriteria: [
      { id: 'r1', name: 'Personalverantwortung', description: 'Anzahl direkt unterstellter Mitarbeiter', isLegal: false, isEditable: true },
      { id: 'r2', name: 'Budgetverantwortung', description: 'Höhe des verwalteten Budgets', isLegal: false, isEditable: true },
      { id: 'r3', name: 'Strategische Verantwortung', description: 'Einfluss auf Unternehmensstrategie', isLegal: false, isEditable: true },
      { id: 'r4', name: 'Kundenverantwortung', description: 'Direkte Kundenbeziehungen', isLegal: false, isEditable: true },
    ],
    levels: [
      { level: 1, title: 'Ausführungsverantwortung', description: 'Verantwortung für die ordnungsgemäße Ausführung klar definierter Aufgaben.' },
      { level: 2, title: 'Aufgaben- und Ergebnisverantwortung', description: 'Verantwortung für eigene Arbeitsergebnisse oder abgegrenzte Teilaufgaben.' },
      { level: 3, title: 'Prozess- oder Projektverantwortung', description: 'Verantwortung für Prozesse, Projekte oder Teilbereiche inklusive relevanter Entscheidungsbefugnisse.' },
      { level: 4, title: 'Führungs- oder Budgetverantwortung', description: 'Verantwortung für Mitarbeitende, Budgets oder wesentliche Ressourcen innerhalb eines Bereichs.' },
      { level: 5, title: 'Gesamt- bzw. strategische Verantwortung', description: 'Übergreifende Verantwortung für Organisationseinheiten, strategische Steuerung oder wesentliche wirtschaftliche Auswirkungen.' },
    ],
  },
  {
    id: 'workingConditions',
    name: 'Arbeitsbedingungen',
    description: 'Äußere und organisatorische Bedingungen, unter denen die Tätigkeit regelmäßig ausgeübt wird.',
    subCriteria: [
      { id: 'w1', name: 'Arbeitsumgebung', description: 'Physische Arbeitsbedingungen', isLegal: false, isEditable: true },
      { id: 'w2', name: 'Arbeitszeiten', description: 'Schichtarbeit, Bereitschaft, Überstunden', isLegal: false, isEditable: true },
      { id: 'w3', name: 'Reisetätigkeit', description: 'Erforderliche Dienstreisen', isLegal: false, isEditable: true },
    ],
    levels: [
      { level: 1, title: 'Sehr günstige Arbeitsbedingungen', description: 'Stabile, vorhersehbare und gesundheitlich unkritische Arbeitsbedingungen.' },
      { level: 2, title: 'Günstige Arbeitsbedingungen', description: 'Überwiegend stabile Bedingungen mit gelegentlichen Abweichungen, z. B. zeitlich oder organisatorisch.' },
      { level: 3, title: 'Wechselnde Arbeitsbedingungen', description: 'Regelmäßig wechselnde Arbeitszeiten, -orte oder organisatorische Anforderungen.' },
      { level: 4, title: 'Erschwerte Arbeitsbedingungen', description: 'Häufig belastende oder erschwerte Bedingungen, z. B. Schichtarbeit, erhöhte Umwelteinflüsse oder organisatorische Unsicherheiten.' },
      { level: 5, title: 'Besondere Arbeitsbedingungen', description: 'Dauerhaft besonders belastende, gesundheitsrelevante oder risikobehaftete Arbeitsbedingungen.' },
    ],
  },
];

export const dimensionIcons = {
  skills: 'Brain',
  effort: 'Dumbbell',
  responsibility: 'Shield',
  workingConditions: 'Factory',
} as const;

export const dimensionColors = {
  skills: { text: 'text-blue-600', bg: 'bg-blue-100', fill: 'bg-blue-500' },
  effort: { text: 'text-orange-600', bg: 'bg-orange-100', fill: 'bg-orange-500' },
  responsibility: { text: 'text-purple-600', bg: 'bg-purple-100', fill: 'bg-purple-500' },
  workingConditions: { text: 'text-green-600', bg: 'bg-green-100', fill: 'bg-green-500' },
} as const;
