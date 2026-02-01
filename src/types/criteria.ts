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
export const defaultCriteriaDimensions: CriteriaDimension[] = [
  {
    id: 'skills',
    name: 'Kenntnisse & Fähigkeiten',
    description: 'Erforderliche Ausbildung, Berufserfahrung, Fachkenntnisse und kognitive Fähigkeiten',
    subCriteria: [
      { id: 's1', name: 'Fachliche Qualifikation', description: 'Erforderliche Ausbildung und Zertifizierungen', isLegal: true, isEditable: false },
      { id: 's2', name: 'Berufserfahrung', description: 'Jahre relevanter Berufserfahrung', isLegal: true, isEditable: false },
      { id: 's3', name: 'Sprachkenntnisse', description: 'Erforderliche Sprachkenntnisse', isLegal: false, isEditable: true },
      { id: 's4', name: 'IT-Kenntnisse', description: 'Technische Fähigkeiten und Softwarekenntnisse', isLegal: false, isEditable: true },
    ],
    levels: [
      { level: 1, title: 'Grundkenntnisse', description: 'Basiswissen, kurze Einarbeitung, keine Spezialkenntnisse erforderlich' },
      { level: 2, title: 'Erweiterte Kenntnisse', description: 'Berufsausbildung oder vergleichbare Qualifikation, grundlegende Fachkenntnisse' },
      { level: 3, title: 'Fachkenntnisse', description: 'Fundierte Ausbildung mit Berufserfahrung, spezialisiertes Fachwissen' },
      { level: 4, title: 'Expertenwissen', description: 'Hochschulabschluss oder langjährige Erfahrung, tiefgreifende Expertise' },
      { level: 5, title: 'Spezialexpertise', description: 'Höchste Qualifikation, strategisches Wissen, Innovationsfähigkeit' },
    ],
  },
  {
    id: 'effort',
    name: 'Belastung & Anstrengung',
    description: 'Physische und psychische Anforderungen, Konzentration, Stressbelastung',
    subCriteria: [
      { id: 'e1', name: 'Physische Belastung', description: 'Körperliche Anforderungen der Tätigkeit', isLegal: true, isEditable: false },
      { id: 'e2', name: 'Psychische Belastung', description: 'Mentale Anforderungen und Stresslevel', isLegal: true, isEditable: false },
      { id: 'e3', name: 'Arbeitsintensität', description: 'Arbeitstempo und Deadlines', isLegal: false, isEditable: true },
    ],
    levels: [
      { level: 1, title: 'Geringe Belastung', description: 'Routinetätigkeiten, normale Arbeitsbelastung, wenig Stress' },
      { level: 2, title: 'Moderate Belastung', description: 'Gelegentlicher Zeitdruck, mittlere Konzentrationsanforderung' },
      { level: 3, title: 'Erhöhte Belastung', description: 'Regelmäßiger Zeitdruck, hohe Konzentration, komplexe Aufgaben' },
      { level: 4, title: 'Hohe Belastung', description: 'Konstanter Druck, sehr hohe mentale Anforderungen, Multitasking' },
      { level: 5, title: 'Sehr hohe Belastung', description: 'Extreme Anforderungen, kritische Entscheidungen unter Druck' },
    ],
  },
  {
    id: 'responsibility',
    name: 'Verantwortung',
    description: 'Verantwortung für Mitarbeiter, Budget, Ergebnisse und strategische Entscheidungen',
    subCriteria: [
      { id: 'r1', name: 'Personalverantwortung', description: 'Anzahl direkt unterstellter Mitarbeiter', isLegal: true, isEditable: false },
      { id: 'r2', name: 'Budgetverantwortung', description: 'Höhe des verwalteten Budgets', isLegal: true, isEditable: false },
      { id: 'r3', name: 'Strategische Verantwortung', description: 'Einfluss auf Unternehmensstrategie', isLegal: false, isEditable: true },
      { id: 'r4', name: 'Kundenverantwortung', description: 'Direkte Kundenbeziehungen', isLegal: false, isEditable: true },
    ],
    levels: [
      { level: 1, title: 'Eigenverantwortung', description: 'Verantwortung für eigene Aufgaben, keine Führungsverantwortung' },
      { level: 2, title: 'Erweiterte Verantwortung', description: 'Mitverantwortung für Teilergebnisse, fachliche Anleitung' },
      { level: 3, title: 'Teamverantwortung', description: 'Verantwortung für Projektergebnisse oder kleine Teams' },
      { level: 4, title: 'Bereichsverantwortung', description: 'Führung größerer Teams, Budgetverantwortung, operative Entscheidungen' },
      { level: 5, title: 'Strategische Verantwortung', description: 'Unternehmensweite Verantwortung, strategische Ausrichtung' },
    ],
  },
  {
    id: 'workingConditions',
    name: 'Arbeitsbedingungen',
    description: 'Arbeitsumgebung, Arbeitszeiten, Reisetätigkeit, besondere Umstände',
    subCriteria: [
      { id: 'w1', name: 'Arbeitsumgebung', description: 'Physische Arbeitsbedingungen', isLegal: true, isEditable: false },
      { id: 'w2', name: 'Arbeitszeiten', description: 'Schichtarbeit, Bereitschaft, Überstunden', isLegal: true, isEditable: false },
      { id: 'w3', name: 'Reisetätigkeit', description: 'Erforderliche Dienstreisen', isLegal: false, isEditable: true },
    ],
    levels: [
      { level: 1, title: 'Normale Bedingungen', description: 'Büroarbeit, feste Arbeitszeiten, keine besonderen Belastungen' },
      { level: 2, title: 'Leicht erschwert', description: 'Gelegentliche Überstunden, moderate Reisetätigkeit' },
      { level: 3, title: 'Erschwerte Bedingungen', description: 'Regelmäßige Überstunden, häufige Reisen, flexible Verfügbarkeit' },
      { level: 4, title: 'Stark erschwert', description: 'Unregelmäßige Arbeitszeiten, hohe Reisetätigkeit, Rufbereitschaft' },
      { level: 5, title: 'Extreme Bedingungen', description: 'Ständige Erreichbarkeit, internationale Reisetätigkeit, Schichtarbeit' },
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
