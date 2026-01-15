import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { BookOpen, Brain, Dumbbell, Shield, CloudSun, Plus, Lock } from 'lucide-react';

interface Criterion {
  id: string;
  name: string;
  description: string;
  isLegal: boolean;
  isEditable: boolean;
}

interface Dimension {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  criteria: Criterion[];
}

const initialDimensions: Dimension[] = [
  {
    id: 'skills',
    name: 'Kompetenzen (Skills)',
    icon: <Brain className="h-5 w-5" />,
    description: 'Fachliche und methodische Fähigkeiten',
    criteria: [
      { id: 's1', name: 'Fachliche Qualifikation', description: 'Erforderliche Ausbildung und Zertifizierungen', isLegal: true, isEditable: false },
      { id: 's2', name: 'Berufserfahrung', description: 'Jahre relevanter Berufserfahrung', isLegal: true, isEditable: false },
      { id: 's3', name: 'Sprachkenntnisse', description: 'Erforderliche Sprachkenntnisse', isLegal: false, isEditable: true },
      { id: 's4', name: 'IT-Kenntnisse', description: 'Technische Fähigkeiten und Softwarekenntnisse', isLegal: false, isEditable: true },
    ],
  },
  {
    id: 'effort',
    name: 'Belastung (Effort)',
    icon: <Dumbbell className="h-5 w-5" />,
    description: 'Physische und psychische Anforderungen',
    criteria: [
      { id: 'e1', name: 'Physische Belastung', description: 'Körperliche Anforderungen der Tätigkeit', isLegal: true, isEditable: false },
      { id: 'e2', name: 'Psychische Belastung', description: 'Mentale Anforderungen und Stresslevel', isLegal: true, isEditable: false },
      { id: 'e3', name: 'Arbeitsintensität', description: 'Arbeitstempo und Deadlines', isLegal: false, isEditable: true },
    ],
  },
  {
    id: 'responsibility',
    name: 'Verantwortung (Responsibility)',
    icon: <Shield className="h-5 w-5" />,
    description: 'Führungs- und Entscheidungsverantwortung',
    criteria: [
      { id: 'r1', name: 'Personalverantwortung', description: 'Anzahl direkt unterstellter Mitarbeiter', isLegal: true, isEditable: false },
      { id: 'r2', name: 'Budgetverantwortung', description: 'Höhe des verwalteten Budgets', isLegal: true, isEditable: false },
      { id: 'r3', name: 'Strategische Verantwortung', description: 'Einfluss auf Unternehmensstrategie', isLegal: false, isEditable: true },
      { id: 'r4', name: 'Kundenverantwortung', description: 'Direkte Kundenbeziehungen', isLegal: false, isEditable: true },
    ],
  },
  {
    id: 'workingConditions',
    name: 'Arbeitsbedingungen (Working Conditions)',
    icon: <CloudSun className="h-5 w-5" />,
    description: 'Umgebung und Arbeitszeitmodelle',
    criteria: [
      { id: 'w1', name: 'Arbeitsumgebung', description: 'Physische Arbeitsbedingungen', isLegal: true, isEditable: false },
      { id: 'w2', name: 'Arbeitszeiten', description: 'Schichtarbeit, Bereitschaft, Überstunden', isLegal: true, isEditable: false },
      { id: 'w3', name: 'Reisetätigkeit', description: 'Erforderliche Dienstreisen', isLegal: false, isEditable: true },
    ],
  },
];

export default function Step3CriteriaFramework() {
  const [dimensions, setDimensions] = useState(initialDimensions);
  const [editingCriterion, setEditingCriterion] = useState<string | null>(null);

  const handleCriterionChange = (
    dimensionId: string,
    criterionId: string,
    field: 'name' | 'description',
    value: string
  ) => {
    setDimensions((prev) =>
      prev.map((dim) =>
        dim.id === dimensionId
          ? {
              ...dim,
              criteria: dim.criteria.map((crit) =>
                crit.id === criterionId ? { ...crit, [field]: value } : crit
              ),
            }
          : dim
      )
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          Schritt 3: Kriterien-Framework (Art. 4 & 6)
        </h2>
        <p className="mt-1 text-muted-foreground">
          Definieren Sie objektive Kriterien zur Bewertung gleichwertiger Arbeit gemäß EU-Richtlinie
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-lg bg-accent/50 p-4">
        <BookOpen className="h-6 w-6 text-primary" />
        <div>
          <p className="font-medium text-foreground">EU Pay Transparency Directive (2023/970)</p>
          <p className="text-sm text-muted-foreground">
            Artikel 4 definiert geschlechtsneutrale Kriterien: Kompetenzen, Belastung, Verantwortung, Arbeitsbedingungen
          </p>
        </div>
      </div>

      <Accordion type="multiple" defaultValue={['skills', 'effort', 'responsibility', 'workingConditions']} className="space-y-4">
        {dimensions.map((dimension) => (
          <AccordionItem
            key={dimension.id}
            value={dimension.id}
            className="rounded-lg border border-border bg-card card-shadow"
          >
            <AccordionTrigger className="px-6 py-4 hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  {dimension.icon}
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-foreground">{dimension.name}</h3>
                  <p className="text-sm text-muted-foreground">{dimension.description}</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <div className="space-y-4">
                {dimension.criteria.map((criterion) => (
                  <div
                    key={criterion.id}
                    className="flex items-start gap-4 rounded-lg border border-border p-4"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        {criterion.isLegal && (
                          <Lock className="h-4 w-4 text-muted-foreground" />
                        )}
                        {editingCriterion === criterion.id && criterion.isEditable ? (
                          <Input
                            value={criterion.name}
                            onChange={(e) =>
                              handleCriterionChange(
                                dimension.id,
                                criterion.id,
                                'name',
                                e.target.value
                              )
                            }
                            className="h-8"
                          />
                        ) : (
                          <span className="font-medium text-foreground">
                            {criterion.name}
                          </span>
                        )}
                        {criterion.isLegal ? (
                          <Badge variant="secondary" className="text-xs">
                            Gesetzlich
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs">
                            Anpassbar
                          </Badge>
                        )}
                      </div>
                      {editingCriterion === criterion.id && criterion.isEditable ? (
                        <Textarea
                          value={criterion.description}
                          onChange={(e) =>
                            handleCriterionChange(
                              dimension.id,
                              criterion.id,
                              'description',
                              e.target.value
                            )
                          }
                          className="min-h-[60px]"
                        />
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          {criterion.description}
                        </p>
                      )}
                    </div>
                    {criterion.isEditable && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setEditingCriterion(
                            editingCriterion === criterion.id ? null : criterion.id
                          )
                        }
                      >
                        {editingCriterion === criterion.id ? 'Speichern' : 'Bearbeiten'}
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" className="mt-2">
                  <Plus className="mr-1 h-4 w-4" />
                  Kriterium hinzufügen
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
