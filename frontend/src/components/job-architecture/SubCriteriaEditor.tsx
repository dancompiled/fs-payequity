import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  CriteriaDimension, SubCriterion, SubCriterionEvaluation, DimensionEvaluation, 
  dimensionColors 
} from '@/types/criteria';
import { 
  Brain, Dumbbell, Shield, Factory, Plus, Pencil, Trash2, Lock, HelpCircle, 
  Check, AlertTriangle, GripVertical
} from 'lucide-react';

interface SubCriteriaEditorProps {
  dimensions: CriteriaDimension[];
  evaluations: DimensionEvaluation[];
  onDimensionsChange: (dimensions: CriteriaDimension[]) => void;
  onEvaluationsChange: (evaluations: DimensionEvaluation[]) => void;
  readOnly?: boolean;
}

const DimensionIcon = ({ dimensionId }: { dimensionId: string }) => {
  switch (dimensionId) {
    case 'skills': return <Brain className="h-5 w-5" />;
    case 'effort': return <Dumbbell className="h-5 w-5" />;
    case 'responsibility': return <Shield className="h-5 w-5" />;
    case 'workingConditions': return <Factory className="h-5 w-5" />;
    default: return null;
  }
};

function SubCriterionLevelSelector({ 
  value, 
  onChange, 
  levels,
  dimensionId,
  disabled = false 
}: { 
  value: number; 
  onChange: (value: number) => void; 
  levels: { level: number; title: string; description: string }[];
  dimensionId: string;
  disabled?: boolean;
}) {
  const colors = dimensionColors[dimensionId as keyof typeof dimensionColors];
  
  return (
    <div className="flex gap-1">
      {levels.map((level) => (
        <TooltipProvider key={level.level}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(level.level)}
                className={`flex-1 h-9 rounded-md border-2 transition-all text-sm font-medium ${
                  value === level.level
                    ? `${colors.bg} ${colors.text} border-current`
                    : value > level.level
                    ? `${colors.bg}/50 border-transparent`
                    : 'bg-muted/30 border-transparent hover:border-muted-foreground/30'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {level.level}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              <p className="font-medium">{level.title}</p>
              <p className="text-xs text-muted-foreground">{level.description}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ))}
    </div>
  );
}

export function SubCriteriaEditor({ 
  dimensions, 
  evaluations, 
  onDimensionsChange, 
  onEvaluationsChange,
  readOnly = false
}: SubCriteriaEditorProps) {
  const { t } = useTranslation('jobArchitecture');
  const [isAddSubCriterionOpen, setIsAddSubCriterionOpen] = useState(false);
  const [isEditSubCriterionOpen, setIsEditSubCriterionOpen] = useState(false);
  const [selectedDimensionId, setSelectedDimensionId] = useState<string | null>(null);
  const [editingSubCriterion, setEditingSubCriterion] = useState<SubCriterion | null>(null);
  const [newSubCriterion, setNewSubCriterion] = useState({ name: '', description: '' });

  const getEvaluation = (dimensionId: string, subCriterionId: string): number => {
    const dimEval = evaluations.find(e => e.dimensionId === dimensionId);
    const subEval = dimEval?.subCriteriaEvaluations.find(s => s.subCriterionId === subCriterionId);
    return subEval?.value || 0;
  };

  const setEvaluation = (dimensionId: string, subCriterionId: string, value: number) => {
    const existingDimIndex = evaluations.findIndex(e => e.dimensionId === dimensionId);
    
    if (existingDimIndex === -1) {
      // Create new dimension evaluation
      const newDimEval: DimensionEvaluation = {
        dimensionId: dimensionId as any,
        subCriteriaEvaluations: [{ subCriterionId, value }],
        averageScore: value,
      };
      onEvaluationsChange([...evaluations, newDimEval]);
    } else {
      // Update existing
      const updatedEvaluations = [...evaluations];
      const dimEval = { ...updatedEvaluations[existingDimIndex] };
      const subEvals = [...dimEval.subCriteriaEvaluations];
      
      const subIndex = subEvals.findIndex(s => s.subCriterionId === subCriterionId);
      if (subIndex === -1) {
        subEvals.push({ subCriterionId, value });
      } else {
        subEvals[subIndex] = { ...subEvals[subIndex], value };
      }
      
      dimEval.subCriteriaEvaluations = subEvals;
      dimEval.averageScore = subEvals.length > 0 
        ? Math.round((subEvals.reduce((sum, s) => sum + s.value, 0) / subEvals.length) * 10) / 10
        : 0;
      
      updatedEvaluations[existingDimIndex] = dimEval;
      onEvaluationsChange(updatedEvaluations);
    }
  };

  const handleAddSubCriterion = () => {
    if (!selectedDimensionId || !newSubCriterion.name.trim()) return;
    
    const updatedDimensions = dimensions.map(dim => {
      if (dim.id === selectedDimensionId) {
        return {
          ...dim,
          subCriteria: [
            ...dim.subCriteria,
            {
              id: `custom-${Date.now()}`,
              name: newSubCriterion.name.trim(),
              description: newSubCriterion.description.trim(),
              isLegal: false,
              isEditable: true,
            },
          ],
        };
      }
      return dim;
    });
    
    onDimensionsChange(updatedDimensions);
    setIsAddSubCriterionOpen(false);
    setNewSubCriterion({ name: '', description: '' });
    setSelectedDimensionId(null);
  };

  const handleEditSubCriterion = () => {
    if (!selectedDimensionId || !editingSubCriterion) return;
    
    const updatedDimensions = dimensions.map(dim => {
      if (dim.id === selectedDimensionId) {
        return {
          ...dim,
          subCriteria: dim.subCriteria.map(sc => 
            sc.id === editingSubCriterion.id ? editingSubCriterion : sc
          ),
        };
      }
      return dim;
    });
    
    onDimensionsChange(updatedDimensions);
    setIsEditSubCriterionOpen(false);
    setEditingSubCriterion(null);
    setSelectedDimensionId(null);
  };

  const handleDeleteSubCriterion = (dimensionId: string, subCriterionId: string) => {
    const updatedDimensions = dimensions.map(dim => {
      if (dim.id === dimensionId) {
        return {
          ...dim,
          subCriteria: dim.subCriteria.filter(sc => sc.id !== subCriterionId),
        };
      }
      return dim;
    });
    onDimensionsChange(updatedDimensions);
    
    // Also remove any evaluations for this sub-criterion
    const updatedEvaluations = evaluations.map(e => {
      if (e.dimensionId === dimensionId) {
        return {
          ...e,
          subCriteriaEvaluations: e.subCriteriaEvaluations.filter(
            s => s.subCriterionId !== subCriterionId
          ),
        };
      }
      return e;
    });
    onEvaluationsChange(updatedEvaluations);
  };

  const getDimensionAverage = (dimensionId: string): number => {
    const dimEval = evaluations.find(e => e.dimensionId === dimensionId);
    return dimEval?.averageScore || 0;
  };

  const getCompletionStatus = (dimension: CriteriaDimension): { complete: number; total: number } => {
    const legalCriteria = dimension.subCriteria.filter(sc => sc.isLegal);
    const evaluated = legalCriteria.filter(sc => getEvaluation(dimension.id, sc.id) > 0);
    return { complete: evaluated.length, total: legalCriteria.length };
  };

  return (
    <div className="space-y-4">
      <Accordion type="multiple" defaultValue={dimensions.map(d => d.id)} className="space-y-4">
        {dimensions.map((dimension) => {
          const colors = dimensionColors[dimension.id];
          const average = getDimensionAverage(dimension.id);
          const status = getCompletionStatus(dimension);
          const isComplete = status.complete === status.total;
          
          return (
            <AccordionItem
              key={dimension.id}
              value={dimension.id}
              className="rounded-lg border bg-card overflow-hidden"
            >
              <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/50">
                <div className="flex flex-1 items-center justify-between pr-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${colors.bg}`}>
                      <DimensionIcon dimensionId={dimension.id} />
                    </div>
                    <div className="text-left">
                      <h4 className="font-semibold">{dimension.name}</h4>
                      <p className="text-xs text-muted-foreground">{t('criteria.subCriteriaCount', { count: dimension.subCriteria.length })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {!isComplete && (
                      <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                        <AlertTriangle className="mr-1 h-3 w-3" />
                        {t('export.incomplete')}
                      </Badge>
                    )}
                    {isComplete && status.total > 0 && (
                      <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                        <Check className="mr-1 h-3 w-3" />
                        {t('export.complete')}
                      </Badge>
                    )}
                    <Badge variant="outline" className={`${colors.bg} ${colors.text} border-0`}>
                      Ø {average.toFixed(1)}/5
                    </Badge>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 pt-2">
                <div className="space-y-3">
                  {dimension.subCriteria.map((subCriterion) => {
                    const value = getEvaluation(dimension.id, subCriterion.id);
                    const currentLevel = dimension.levels.find(l => l.level === value);
                    
                    return (
                      <div
                        key={subCriterion.id}
                        className={`rounded-lg border p-3 ${
                          subCriterion.isLegal && value === 0 ? 'border-warning/50 bg-warning/5' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex items-start gap-2 flex-1">
                            <GripVertical className="h-4 w-4 text-muted-foreground/50 mt-0.5 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                {subCriterion.isLegal && (
                                  <Lock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                )}
                                <span className="font-medium text-sm">{subCriterion.name}</span>
                                {subCriterion.isLegal ? (
                                  <Badge variant="secondary" className="text-xs shrink-0">{t('common:legal')}</Badge>
                                ) : (
                                  <Badge variant="outline" className="text-xs shrink-0">{t('common:optional')}</Badge>
                                )}
                                {subCriterion.isLegal && value === 0 && (
                                  <Badge variant="outline" className="text-xs bg-warning/10 text-warning border-warning/20 shrink-0">
                                    {t('export.incomplete')}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-0.5">{subCriterion.description}</p>
                            </div>
                          </div>
                          {!readOnly && subCriterion.isEditable && (
                            <div className="flex gap-1 shrink-0">
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7"
                                onClick={() => {
                                  setSelectedDimensionId(dimension.id);
                                  setEditingSubCriterion(subCriterion);
                                  setIsEditSubCriterionOpen(true);
                                }}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 text-destructive"
                                onClick={() => handleDeleteSubCriterion(dimension.id, subCriterion.id)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-3 space-y-2">
                          <SubCriterionLevelSelector
                            value={value}
                            onChange={(val) => setEvaluation(dimension.id, subCriterion.id, val)}
                            levels={dimension.levels}
                            dimensionId={dimension.id}
                            disabled={readOnly}
                          />
                          {value > 0 && currentLevel && (
                            <p className="text-xs text-muted-foreground pl-1">
                              <span className="font-medium">{currentLevel.title}:</span> {currentLevel.description}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  
                  {!readOnly && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() => {
                        setSelectedDimensionId(dimension.id);
                        setIsAddSubCriterionOpen(true);
                      }}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      {t('criteria.editSubCriteria')}
                    </Button>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      {/* Add Sub-Criterion Dialog */}
      <Dialog open={isAddSubCriterionOpen} onOpenChange={setIsAddSubCriterionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('criteria.editSubCriteria')}</DialogTitle>
            <DialogDescription>
              {dimensions.find(d => d.id === selectedDimensionId)?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t('families.familyName')}</Label>
              <Input
                value={newSubCriterion.name}
                onChange={(e) => setNewSubCriterion({ ...newSubCriterion, name: e.target.value })}
                placeholder={t('families.familyNamePlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('families.familyDescription')}</Label>
              <Textarea
                value={newSubCriterion.description}
                onChange={(e) => setNewSubCriterion({ ...newSubCriterion, description: e.target.value })}
                placeholder={t('families.familyDescPlaceholder')}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddSubCriterionOpen(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button onClick={handleAddSubCriterion}>{t('common:actions.add')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Sub-Criterion Dialog */}
      <Dialog open={isEditSubCriterionOpen} onOpenChange={setIsEditSubCriterionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('criteria.editSubCriteria')}</DialogTitle>
          </DialogHeader>
          {editingSubCriterion && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>{t('families.familyName')}</Label>
                <Input
                  value={editingSubCriterion.name}
                  onChange={(e) => setEditingSubCriterion({ ...editingSubCriterion, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('families.familyDescription')}</Label>
                <Textarea
                  value={editingSubCriterion.description}
                  onChange={(e) => setEditingSubCriterion({ ...editingSubCriterion, description: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditSubCriterionOpen(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button onClick={handleEditSubCriterion}>{t('common:actions.save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
