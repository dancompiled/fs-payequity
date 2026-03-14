import { useTranslation } from 'react-i18next';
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

type TFunction = (key: string, options?: Record<string, unknown>) => string;

const getActionsForGroup = (group: CriticalGroup, t: TFunction): RecommendedAction[] => {
  const baseActions: RecommendedAction[] = [
    {
      id: 'analysis-1',
      title: t('actions.rootCause.title'),
      description: t('actions.rootCause.description', { count: group.employees, family: group.jobFamily, level: group.jobLevel }),
      priority: 'high',
      category: 'analysis',
      timeframe: t('actions.rootCause.timeframe'),
    },
    {
      id: 'analysis-2',
      title: t('actions.jointAssessment.title'),
      description: t('actions.jointAssessment.description'),
      priority: 'high',
      category: 'analysis',
      timeframe: t('actions.jointAssessment.timeframe'),
    },
  ];

  if (group.gpg > 7) {
    baseActions.push({
      id: 'policy-1',
      title: t('actions.salaryAdjustment.title'),
      description: t('actions.salaryAdjustment.description', { gpg: group.gpg.toFixed(1) }),
      priority: 'high',
      category: 'policy',
      timeframe: t('actions.salaryAdjustment.timeframe'),
    });
  }

  baseActions.push(
    {
      id: 'communication-1',
      title: t('actions.communication.title'),
      description: t('actions.communication.description'),
      priority: 'medium',
      category: 'communication',
      timeframe: t('actions.communication.timeframe'),
    },
    {
      id: 'monitoring-1',
      title: t('actions.monitoring.title'),
      description: t('actions.monitoring.description'),
      priority: 'medium',
      category: 'monitoring',
      timeframe: t('actions.monitoring.timeframe'),
    }
  );

  return baseActions;
};

const priorityColors = {
  high: 'bg-danger text-danger-foreground',
  medium: 'bg-warning text-warning-foreground',
  low: 'bg-muted text-muted-foreground',
};

const categoryIcons = {
  analysis: TrendingDown,
  policy: FileText,
  communication: Users,
  monitoring: Clock,
};

export function ActionsPanel({ criticalGroups }: ActionsPanelProps) {
  const { t } = useTranslation('dashboard');

  if (criticalGroups.length === 0) {
    return (
      <Card className="card-shadow border-success/30 bg-success/5">
        <CardContent className="flex items-center gap-4 p-6">
          <CheckCircle2 className="h-10 w-10 text-success" />
          <div>
            <h3 className="font-semibold text-foreground">{t('actions.noCritical')}</h3>
            <p className="text-sm text-muted-foreground">
              {t('actions.noCriticalDesc')}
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
          {t('actions.title')}
        </CardTitle>
        <CardDescription>
          {t('actions.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" className="w-full">
          {criticalGroups.map((group, groupIndex) => {
            const actions = getActionsForGroup(group, t as TFunction);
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
                          {t('alerts.employees', { count: group.employees })}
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
                                    {t('actions.priority', { level: t(`actions.priority${action.priority.charAt(0).toUpperCase() + action.priority.slice(1)}`) })}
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
                        {t('actions.exportPdf')}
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