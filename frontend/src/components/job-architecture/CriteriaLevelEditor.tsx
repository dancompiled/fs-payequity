import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CriteriaDimension, dimensionColors } from '@/types/criteria';
import { Brain, Dumbbell, Shield, Factory, Pencil, Save, RotateCcw } from 'lucide-react';

interface CriteriaLevelEditorProps {
  dimensions: CriteriaDimension[];
  onDimensionsChange: (dimensions: CriteriaDimension[]) => void;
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

export function CriteriaLevelEditor({ dimensions, onDimensionsChange }: CriteriaLevelEditorProps) {
  const { t } = useTranslation('jobArchitecture');
  const [editingDimension, setEditingDimension] = useState<CriteriaDimension | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleSave = () => {
    if (!editingDimension) return;
    
    const updatedDimensions = dimensions.map(dim =>
      dim.id === editingDimension.id ? editingDimension : dim
    );
    onDimensionsChange(updatedDimensions);
    setIsEditOpen(false);
    setEditingDimension(null);
  };

  const handleLevelChange = (
    levelIndex: number, 
    field: 'title' | 'description', 
    value: string
  ) => {
    if (!editingDimension) return;
    
    const updatedLevels = editingDimension.levels.map((level, idx) =>
      idx === levelIndex ? { ...level, [field]: value } : level
    );
    
    setEditingDimension({
      ...editingDimension,
      levels: updatedLevels,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{t('criteria.editLevels')}</h3>
          <p className="text-sm text-muted-foreground">
            {t('criteria.editLevelsDesc')}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {dimensions.map((dimension) => {
          const colors = dimensionColors[dimension.id];
          
          return (
            <Card key={dimension.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${colors.bg}`}>
                      <DimensionIcon dimensionId={dimension.id} />
                    </div>
                    <div>
                      <CardTitle className="text-base">{dimension.name}</CardTitle>
                      <CardDescription className="text-xs">{dimension.description}</CardDescription>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingDimension({ ...dimension });
                      setIsEditOpen(true);
                    }}
                  >
                    <Pencil className="mr-1 h-3 w-3" />
                    {t('common:actions.edit')}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {dimension.levels.map((level) => (
                    <div
                      key={level.level}
                      className="flex items-start gap-2 rounded border p-2"
                    >
                      <div className={`flex h-6 w-6 items-center justify-center rounded-full ${colors.bg} ${colors.text} font-bold text-xs shrink-0`}>
                        {level.level}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{level.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2">{level.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit Levels Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {editingDimension && (
                <>
                  <div className={`p-2 rounded-lg ${dimensionColors[editingDimension.id].bg}`}>
                    <DimensionIcon dimensionId={editingDimension.id} />
                  </div>
                  {editingDimension.name} - {t('criteria.editLevels')}
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {t('criteria.editLevelsDesc')}
            </DialogDescription>
          </DialogHeader>
          
          {editingDimension && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>{t('families.familyDescription')}</Label>
                <Textarea
                  value={editingDimension.description}
                  onChange={(e) => setEditingDimension({ ...editingDimension, description: e.target.value })}
                  rows={2}
                />
              </div>
              
              <div className="space-y-4">
                <Label>{t('criteria.editLevels')}</Label>
                {editingDimension.levels.map((level, index) => (
                  <div key={level.level} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${dimensionColors[editingDimension.id].bg} ${dimensionColors[editingDimension.id].text} font-bold`}>
                        {level.level}
                      </div>
                      <Input
                        value={level.title}
                        onChange={(e) => handleLevelChange(index, 'title', e.target.value)}
                        placeholder={t('families.familyNamePlaceholder')}
                        className="flex-1"
                      />
                    </div>
                    <Textarea
                      value={level.description}
                      onChange={(e) => handleLevelChange(index, 'description', e.target.value)}
                      placeholder={t('families.familyDescPlaceholder')}
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              {t('common:actions.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
