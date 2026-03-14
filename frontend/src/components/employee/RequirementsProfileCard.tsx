import { useTranslation } from 'react-i18next';
import { useFormatting } from '@/hooks/useFormatting';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  CriteriaDimension, DimensionEvaluation, defaultCriteriaDimensions, dimensionColors
} from '@/types/criteria';
import { Brain, Dumbbell, Shield, Factory, Target, CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface RequirementsProfileCardProps {
  jobFamily: string;
  jobLevel: string;
}

// Mock profile data - in production this would come from context or API
const mockProfilesData: Record<string, Record<string, {
  description?: string;
  evaluations: DimensionEvaluation[];
}>> = {
  'Engineering': {
    'Junior': { 
      description: 'Einstiegsposition mit Mentoring',
      evaluations: [
        { dimensionId: 'skills', subCriteriaEvaluations: [
          { subCriterionId: 's1', value: 2 }, { subCriterionId: 's2', value: 1 },
          { subCriterionId: 's3', value: 2 }, { subCriterionId: 's4', value: 3 }
        ], averageScore: 2 },
        { dimensionId: 'effort', subCriteriaEvaluations: [
          { subCriterionId: 'e1', value: 2 }, { subCriterionId: 'e2', value: 2 }, { subCriterionId: 'e3', value: 2 }
        ], averageScore: 2 },
        { dimensionId: 'responsibility', subCriteriaEvaluations: [
          { subCriterionId: 'r1', value: 1 }, { subCriterionId: 'r2', value: 1 }
        ], averageScore: 1 },
        { dimensionId: 'workingConditions', subCriteriaEvaluations: [
          { subCriterionId: 'w1', value: 2 }, { subCriterionId: 'w2', value: 2 }
        ], averageScore: 2 },
      ]
    },
    'Mid-Level': { 
      description: 'Selbstständige Projektarbeit',
      evaluations: [
        { dimensionId: 'skills', subCriteriaEvaluations: [
          { subCriterionId: 's1', value: 3 }, { subCriterionId: 's2', value: 3 },
          { subCriterionId: 's3', value: 2 }, { subCriterionId: 's4', value: 4 }
        ], averageScore: 3 },
        { dimensionId: 'effort', subCriteriaEvaluations: [
          { subCriterionId: 'e1', value: 2 }, { subCriterionId: 'e2', value: 3 }, { subCriterionId: 'e3', value: 3 }
        ], averageScore: 2.7 },
        { dimensionId: 'responsibility', subCriteriaEvaluations: [
          { subCriterionId: 'r1', value: 1 }, { subCriterionId: 'r2', value: 1 }, { subCriterionId: 'r3', value: 2 }
        ], averageScore: 1.3 },
        { dimensionId: 'workingConditions', subCriteriaEvaluations: [
          { subCriterionId: 'w1', value: 2 }, { subCriterionId: 'w2', value: 2 }
        ], averageScore: 2 },
      ]
    },
    'Senior': { 
      description: 'Technische Führung und Architektur',
      evaluations: [
        { dimensionId: 'skills', subCriteriaEvaluations: [
          { subCriterionId: 's1', value: 4 }, { subCriterionId: 's2', value: 4 },
          { subCriterionId: 's3', value: 3 }, { subCriterionId: 's4', value: 5 }
        ], averageScore: 4 },
        { dimensionId: 'effort', subCriteriaEvaluations: [
          { subCriterionId: 'e1', value: 2 }, { subCriterionId: 'e2', value: 4 }, { subCriterionId: 'e3', value: 4 }
        ], averageScore: 3.3 },
        { dimensionId: 'responsibility', subCriteriaEvaluations: [
          { subCriterionId: 'r1', value: 2 }, { subCriterionId: 'r2', value: 2 }, { subCriterionId: 'r3', value: 3 }, { subCriterionId: 'r4', value: 3 }
        ], averageScore: 2.5 },
        { dimensionId: 'workingConditions', subCriteriaEvaluations: [
          { subCriterionId: 'w1', value: 2 }, { subCriterionId: 'w2', value: 3 }, { subCriterionId: 'w3', value: 3 }
        ], averageScore: 2.7 },
      ]
    },
    'Lead': { 
      description: 'Teamführung und strategische Planung',
      evaluations: [
        { dimensionId: 'skills', subCriteriaEvaluations: [
          { subCriterionId: 's1', value: 5 }, { subCriterionId: 's2', value: 5 }
        ], averageScore: 5 },
        { dimensionId: 'effort', subCriteriaEvaluations: [
          { subCriterionId: 'e1', value: 2 }, { subCriterionId: 'e2', value: 4 }
        ], averageScore: 3 },
        { dimensionId: 'responsibility', subCriteriaEvaluations: [
          { subCriterionId: 'r1', value: 4 }, { subCriterionId: 'r2', value: 3 }, { subCriterionId: 'r3', value: 4 }
        ], averageScore: 3.7 },
        { dimensionId: 'workingConditions', subCriteriaEvaluations: [
          { subCriterionId: 'w1', value: 2 }, { subCriterionId: 'w2', value: 3 }
        ], averageScore: 2.5 },
      ]
    },
  },
};

const DimensionIcon = ({ dimensionId, className }: { dimensionId: string; className?: string }) => {
  switch (dimensionId) {
    case 'skills': return <Brain className={className} />;
    case 'effort': return <Dumbbell className={className} />;
    case 'responsibility': return <Shield className={className} />;
    case 'workingConditions': return <Factory className={className} />;
    default: return null;
  }
};

export function RequirementsProfileCard({ jobFamily, jobLevel }: RequirementsProfileCardProps) {
  const { t } = useTranslation(['jobArchitecture', 'common']);
  const { formatNumber } = useFormatting();
  const criteriaDimensions = defaultCriteriaDimensions;
  const profile = mockProfilesData[jobFamily]?.[jobLevel];
  
  if (!profile || profile.evaluations.length === 0) {
    return (
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            {t('profiles.requirementsProfile')}
          </CardTitle>
          <CardDescription>{jobFamily} - {jobLevel}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
            <AlertCircle className="h-12 w-12 mb-3 text-warning" />
            <p className="font-medium">{t('profiles.noProfile')}</p>
            <p className="text-sm mt-1">{t('profiles.noProfileHint')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getSubCriterion = (dimensionId: string, subCriterionId: string) => {
    const dimension = criteriaDimensions.find(d => d.id === dimensionId);
    return dimension?.subCriteria.find(sc => sc.id === subCriterionId);
  };

  const getLevelInfo = (dimensionId: string, level: number) => {
    const dimension = criteriaDimensions.find(d => d.id === dimensionId);
    return dimension?.levels.find(l => l.level === level);
  };

  return (
    <Card className="card-shadow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          {t('profiles.requirementsProfile')}
        </CardTitle>
        <CardDescription>
          {jobFamily} - {jobLevel}
          {profile.description && ` • ${profile.description}`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overview bars */}
        <div className="grid gap-3">
          {criteriaDimensions.map(dim => {
            const colors = dimensionColors[dim.id];
            const dimEval = profile.evaluations.find(e => e.dimensionId === dim.id);
            const avgScore = dimEval?.averageScore || 0;
            const levelInfo = getLevelInfo(dim.id, Math.round(avgScore));
            
            return (
              <div key={dim.id} className="flex items-center gap-3">
                <div className={`p-1.5 rounded ${colors.bg} shrink-0`}>
                  <DimensionIcon dimensionId={dim.id} className={`h-4 w-4 ${colors.text}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium truncate">{dim.name}</span>
                    <Badge variant="outline" className={`${colors.bg} ${colors.text} border-0 text-xs ml-2 shrink-0`}>
                      {formatNumber(avgScore, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}/5
                    </Badge>
                  </div>
                  <Progress value={avgScore * 20} className="h-2" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed sub-criteria accordion */}
        <Accordion type="multiple" className="w-full">
          {criteriaDimensions.map(dim => {
            const colors = dimensionColors[dim.id];
            const dimEval = profile.evaluations.find(e => e.dimensionId === dim.id);
            
            if (!dimEval || dimEval.subCriteriaEvaluations.length === 0) return null;

            return (
              <AccordionItem key={dim.id} value={dim.id}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-2">
                    <div className={`p-1 rounded ${colors.bg}`}>
                      <DimensionIcon dimensionId={dim.id} className={`h-3.5 w-3.5 ${colors.text}`} />
                    </div>
                    <span className="text-sm">{dim.name}</span>
                    <Badge variant="secondary" className="text-xs ml-1">
                      {t('criteria.subCriteriaCount', { count: dimEval.subCriteriaEvaluations.length })}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pt-2">
                    <p className="text-xs text-muted-foreground">{dim.description}</p>
                    
                    <div className="space-y-2">
                      {dimEval.subCriteriaEvaluations.map(scEval => {
                        const sc = getSubCriterion(dim.id, scEval.subCriterionId);
                        const levelInfo = getLevelInfo(dim.id, scEval.value);
                        
                        if (!sc) return null;
                        
                        return (
                          <TooltipProvider key={scEval.subCriterionId}>
                            <div className="rounded-lg border p-3 space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm">{sc.name}</span>
                                    <Badge 
                                      variant={sc.isLegal ? "secondary" : "outline"} 
                                      className="text-xs shrink-0"
                                    >
                                      {sc.isLegal ? t('common:legal') : t('common:optional')}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-0.5">{sc.description}</p>
                                </div>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className={`flex items-center gap-1 px-2 py-1 rounded ${colors.bg} shrink-0`}>
                                      <span className={`font-bold ${colors.text}`}>{scEval.value}</span>
                                      <span className="text-xs text-muted-foreground">/5</span>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent side="left" className="max-w-xs">
                                    {levelInfo ? (
                                      <div>
                                        <p className="font-medium">{levelInfo.title}</p>
                                        <p className="text-xs text-muted-foreground">{levelInfo.description}</p>
                                      </div>
                                    ) : (
                                      <p>{t('profiles.level', { level: scEval.value })}</p>
                                    )}
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                              
                              {/* Visual scale */}
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map(level => (
                                  <Tooltip key={level}>
                                    <TooltipTrigger asChild>
                                      <div 
                                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                                          level <= scEval.value 
                                            ? colors.fill 
                                            : 'bg-muted'
                                        }`}
                                      />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      {getLevelInfo(dim.id, level)?.title || t('profiles.level', { level })}
                                    </TooltipContent>
                                  </Tooltip>
                                ))}
                              </div>
                              
                              {levelInfo && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3 text-success" />
                                  {levelInfo.title}
                                </p>
                              )}
                            </div>
                          </TooltipProvider>
                        );
                      })}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>

        {/* Info box */}
        <div className="rounded-lg bg-muted/50 border p-3 flex items-start gap-2">
          <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            {t('profiles.infoText')}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
