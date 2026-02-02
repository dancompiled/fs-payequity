import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Lightbulb, CheckCircle2, Clock, AlertTriangle, TrendingDown, Users, FileText } from 'lucide-react';

interface CriticalGroup {
  name: string;
  jobFamily: string;
  jobLevel: string;
  gpg: number;
  employees: number;
}

interface ActionsPanelProps {
  criticalGroups: CriticalGroup[];
}

interface RecommendedAction {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  category: 'analysis' | 'policy' | 'communication' | 'monitoring';
  timeframe: string;
}

const getActionsForGroup = (group: CriticalGroup): RecommendedAction[] => {
  const baseActions: RecommendedAction[] = [
    {
      id: 'analysis-1',
      title: 'Ursachenanalyse durchführen',
      description: `Analysieren Sie die Vergütungsstrukturen der ${group.employees} Mitarbeiter in ${group.jobFamily} - ${group.jobLevel}. Identifizieren Sie Faktoren wie Betriebszugehörigkeit, Qualifikationen und Leistungsbeurteilungen.`,
      priority: 'high',
      category: 'analysis',
      timeframe: '2-4 Wochen',
    },
    {
      id: 'analysis-2',
      title: 'Gemeinsame Entgeltbewertung (Art. 10)',
      description: 'Führen Sie gemeinsam mit der Arbeitnehmervertretung eine Entgeltbewertung durch, um objektive Gründe für die Abweichung zu identifizieren oder auszuschließen.',
      priority: 'high',
      category: 'analysis',
      timeframe: '4-6 Wochen',
    },
  ];

  if (group.gpg > 7) {
    baseActions.push({
      id: 'policy-1',
      title: 'Gehaltsanpassungsplan erstellen',
      description: `Bei ${group.gpg.toFixed(1)}% Abweichung empfehlen wir einen strukturierten Plan zur schrittweisen Angleichung. Budget für Korrekturen einplanen.`,
      priority: 'high',
      category: 'policy',
      timeframe: '1-3 Monate',
    });
  }

  baseActions.push(
    {
      id: 'communication-1',
      title: 'Transparenz-Kommunikation vorbereiten',
      description: 'Bereiten Sie eine Kommunikation für betroffene Mitarbeiter vor, die den Status und geplante Maßnahmen erklärt.',
      priority: 'medium',
      category: 'communication',
      timeframe: '2-4 Wochen',
    },
    {
      id: 'monitoring-1',
      title: 'Monitoring einrichten',
      description: 'Etablieren Sie ein vierteljährliches Monitoring dieser Vergleichsgruppe, um Fortschritte zu verfolgen.',
      priority: 'medium',
      category: 'monitoring',
      timeframe: 'Fortlaufend',
    }
  );

  return baseActions;
};

const priorityColors = {
  high: 'bg-danger text-danger-foreground',
  medium: 'bg-warning text-warning-foreground',
  low: 'bg-muted text-muted-foreground',
};

const priorityLabels = {
  high: 'Hoch',
  medium: 'Mittel',
  low: 'Niedrig',
};

const categoryIcons = {
  analysis: TrendingDown,
  policy: FileText,
  communication: Users,
  monitoring: Clock,
};

export function ActionsPanel({ criticalGroups }: ActionsPanelProps) {
  if (criticalGroups.length === 0) {
    return (
      <Card className="card-shadow border-success/30 bg-success/5">
        <CardContent className="flex items-center gap-4 p-6">
          <CheckCircle2 className="h-10 w-10 text-success" />
          <div>
            <h3 className="font-semibold text-foreground">Keine kritischen Abweichungen</h3>
            <p className="text-sm text-muted-foreground">
              Alle Vergleichsgruppen liegen unter dem 5%-Schwellenwert. Weiterhin regelmäßig monitoren.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-shadow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-warning" />
          Empfohlene Maßnahmen
        </CardTitle>
        <CardDescription>
          Aktionen gemäß Art. 10 der EU Pay Transparency Directive für Gruppen mit GPG &gt;5%
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" className="w-full">
          {criticalGroups.map((group, groupIndex) => {
            const actions = getActionsForGroup(group);
            return (
              <AccordionItem key={groupIndex} value={`group-${groupIndex}`}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-4 text-left">
                    <AlertTriangle className="h-5 w-5 text-danger flex-shrink-0" />
                    <div>
                      <span className="font-medium">{group.jobFamily} - {group.jobLevel}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="destructive" className="text-xs">
                          GPG: {group.gpg > 0 ? '+' : ''}{group.gpg.toFixed(1)}%
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {group.employees} Mitarbeiter
                        </span>
                      </div>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pt-2">
                    {actions.map((action) => {
                      const IconComponent = categoryIcons[action.category];
                      return (
                        <div
                          key={action.id}
                          className="rounded-lg border p-4 hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                              <IconComponent className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                              <div>
                                <h4 className="font-medium text-foreground">{action.title}</h4>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {action.description}
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge className={priorityColors[action.priority]} variant="secondary">
                                    Priorität: {priorityLabels[action.priority]}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {action.timeframe}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-2">
                      <Button variant="outline" size="sm" className="w-full">
                        Maßnahmenplan als PDF exportieren
                      </Button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </CardContent>
    </Card>
  );
}