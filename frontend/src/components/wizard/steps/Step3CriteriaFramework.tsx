import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useWizard } from '@/contexts/WizardContext';
import { BookOpen, Brain, Dumbbell, Shield, Factory, Plus, Trash2, Info, Building2, Layers, Users, Pencil, Check } from 'lucide-react';

interface SubCriterion {
  id: string;
  name: string;
  description: string;
  scope: {
    type: 'all' | 'family' | 'level' | 'position';
    value?: string;
  };
}

interface Dimension {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  subCriteria: SubCriterion[];
}

const createInitialDimensions = (t: (key: string) => string): Dimension[] => [
  {
    id: 'skills',
    name: t('dimensions.skills'),
    icon: <Brain className="h-5 w-5" />,
    description: t('dimensions.skillsDesc'),
    subCriteria: [
      { id: 's1', name: t('subCriteria.technicalQualification'), description: t('subCriteria.technicalQualificationDesc'), scope: { type: 'all' } },
      { id: 's2', name: t('subCriteria.workExperience'), description: t('subCriteria.workExperienceDesc'), scope: { type: 'all' } },
      { id: 's3', name: t('subCriteria.languageSkills'), description: t('subCriteria.languageSkillsDesc'), scope: { type: 'all' } },
      { id: 's4', name: t('subCriteria.itSkills'), description: t('subCriteria.itSkillsDesc'), scope: { type: 'all' } },
    ],
  },
  {
    id: 'effort',
    name: t('dimensions.effort'),
    icon: <Dumbbell className="h-5 w-5" />,
    description: t('dimensions.effortDesc'),
    subCriteria: [
      { id: 'e1', name: t('subCriteria.physicalStrain'), description: t('subCriteria.physicalStrainDesc'), scope: { type: 'all' } },
      { id: 'e2', name: t('subCriteria.mentalStrain'), description: t('subCriteria.mentalStrainDesc'), scope: { type: 'all' } },
      { id: 'e3', name: t('subCriteria.workIntensity'), description: t('subCriteria.workIntensityDesc'), scope: { type: 'all' } },
    ],
  },
  {
    id: 'responsibility',
    name: t('dimensions.responsibility'),
    icon: <Shield className="h-5 w-5" />,
    description: t('dimensions.responsibilityDesc'),
    subCriteria: [
      { id: 'r1', name: t('subCriteria.staffResponsibility'), description: t('subCriteria.staffResponsibilityDesc'), scope: { type: 'all' } },
      { id: 'r2', name: t('subCriteria.budgetResponsibility'), description: t('subCriteria.budgetResponsibilityDesc'), scope: { type: 'all' } },
      { id: 'r3', name: t('subCriteria.strategicResponsibility'), description: t('subCriteria.strategicResponsibilityDesc'), scope: { type: 'level', value: 'Senior' } },
      { id: 'r4', name: t('subCriteria.customerResponsibility'), description: t('subCriteria.customerResponsibilityDesc'), scope: { type: 'family', value: 'Sales' } },
    ],
  },
  {
    id: 'workingConditions',
    name: t('dimensions.workingConditions'),
    icon: <Factory className="h-5 w-5" />,
    description: t('dimensions.workingConditionsDesc'),
    subCriteria: [
      { id: 'w1', name: t('subCriteria.workEnvironment'), description: t('subCriteria.workEnvironmentDesc'), scope: { type: 'all' } },
      { id: 'w2', name: t('subCriteria.workingHours'), description: t('subCriteria.workingHoursDesc'), scope: { type: 'all' } },
      { id: 'w3', name: t('subCriteria.travelRequired'), description: t('subCriteria.travelRequiredDesc'), scope: { type: 'family', value: 'Sales' } },
    ],
  },
];

export default function Step3CriteriaFramework() {
  const { t } = useTranslation('wizard');
  const { jobFamilies } = useWizard();
  const [dimensions, setDimensions] = useState(() => createInitialDimensions(t));
  const [editingSubCriterion, setEditingSubCriterion] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedDimensionForAdd, setSelectedDimensionForAdd] = useState<string | null>(null);
  const [newSubCriterion, setNewSubCriterion] = useState({
    name: '',
    description: '',
    scopeType: 'all' as 'all' | 'family' | 'level' | 'position',
    scopeValue: '',
  });

  // Get all unique levels from job families
  const allLevels = [...new Set(jobFamilies.flatMap(f => f.levels.map(l => l.name)))];
  
  // Get unique positions (from employees in real app)
  const allPositions = ['Software Engineer', 'Senior Developer', 'Sales Rep', 'HR Specialist', 'Marketing Manager'];

  const handleSubCriterionChange = (
    dimensionId: string,
    subCriterionId: string,
    field: 'name' | 'description',
    value: string
  ) => {
    setDimensions((prev) =>
      prev.map((dim) =>
        dim.id === dimensionId
          ? {
              ...dim,
              subCriteria: dim.subCriteria.map((sub) =>
                sub.id === subCriterionId ? { ...sub, [field]: value } : sub
              ),
            }
          : dim
      )
    );
  };

  const handleScopeChange = (
    dimensionId: string,
    subCriterionId: string,
    scopeType: 'all' | 'family' | 'level' | 'position',
    scopeValue?: string
  ) => {
    setDimensions((prev) =>
      prev.map((dim) =>
        dim.id === dimensionId
          ? {
              ...dim,
              subCriteria: dim.subCriteria.map((sub) =>
                sub.id === subCriterionId 
                  ? { ...sub, scope: { type: scopeType, value: scopeValue } } 
                  : sub
              ),
            }
          : dim
      )
    );
  };

  const handleAddSubCriterion = () => {
    if (!selectedDimensionForAdd || !newSubCriterion.name.trim()) return;

    const newSub: SubCriterion = {
      id: `custom-${Date.now()}`,
      name: newSubCriterion.name.trim(),
      description: newSubCriterion.description.trim(),
      scope: {
        type: newSubCriterion.scopeType,
        value: newSubCriterion.scopeType !== 'all' ? newSubCriterion.scopeValue : undefined,
      },
    };

    setDimensions((prev) =>
      prev.map((dim) =>
        dim.id === selectedDimensionForAdd
          ? { ...dim, subCriteria: [...dim.subCriteria, newSub] }
          : dim
      )
    );

    setNewSubCriterion({ name: '', description: '', scopeType: 'all', scopeValue: '' });
    setIsAddDialogOpen(false);
    setSelectedDimensionForAdd(null);
  };

  const handleDeleteSubCriterion = (dimensionId: string, subCriterionId: string) => {
    setDimensions((prev) =>
      prev.map((dim) =>
        dim.id === dimensionId
          ? { ...dim, subCriteria: dim.subCriteria.filter((sub) => sub.id !== subCriterionId) }
          : dim
      )
    );
  };

  const openAddDialog = (dimensionId: string) => {
    setSelectedDimensionForAdd(dimensionId);
    setIsAddDialogOpen(true);
  };

  const getScopeIcon = (scopeType: string) => {
    switch (scopeType) {
      case 'family': return <Building2 className="h-3 w-3" />;
      case 'level': return <Layers className="h-3 w-3" />;
      case 'position': return <Users className="h-3 w-3" />;
      default: return null;
    }
  };

  const getScopeLabel = (scope: SubCriterion['scope']) => {
    if (scope.type === 'all') return t('step3.scopeAll');
    switch (scope.type) {
      case 'family': return t('step3.scopeFamilyLabel', { value: scope.value });
      case 'level': return t('step3.scopeLevelLabel', { value: scope.value });
      case 'position': return t('step3.scopePositionLabel', { value: scope.value });
      default: return t('step3.scopeAll');
    }
  };

  const getScopeBadgeVariant = (scopeType: string) => {
    switch (scopeType) {
      case 'family': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'level': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'position': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          {t('step3.title')}
        </h2>
        <p className="mt-1 text-muted-foreground">
          {t('step3.subtitle')}
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-lg bg-accent/50 p-4">
        <BookOpen className="h-6 w-6 text-primary" />
        <div>
          <p className="font-medium text-foreground">{t('step3.euDirective')}</p>
          <p className="text-sm text-muted-foreground">
            {t('step3.euDirectiveDesc')}
          </p>
        </div>
      </div>

      {/* Info about workflow */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">{t('step3.workflow')}</p>
            <p dangerouslySetInnerHTML={{ __html: t('step3.workflowDesc') }} />
          </div>
        </div>
      </div>

      {/* Add Sub-Criterion Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('step3.newSubCriterion')}</DialogTitle>
            <DialogDescription>
              {t('step3.newSubCriterionDesc')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subName">Name</Label>
              <Input
                id="subName"
                value={newSubCriterion.name}
                onChange={(e) => setNewSubCriterion(prev => ({ ...prev, name: e.target.value }))}
                placeholder={t('step3.namePlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subDescription">{t('step3.descriptionLabel')}</Label>
              <Textarea
                id="subDescription"
                value={newSubCriterion.description}
                onChange={(e) => setNewSubCriterion(prev => ({ ...prev, description: e.target.value }))}
                placeholder={t('step3.descriptionPlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('step3.scope')}</Label>
              <Select 
                value={newSubCriterion.scopeType} 
                onValueChange={(val) => setNewSubCriterion(prev => ({ ...prev, scopeType: val as any, scopeValue: '' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('step3.scopeAll')}</SelectItem>
                  <SelectItem value="family">{t('step3.scopeFamily')}</SelectItem>
                  <SelectItem value="level">{t('step3.scopeLevel')}</SelectItem>
                  <SelectItem value="position">{t('step3.scopePosition')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {newSubCriterion.scopeType !== 'all' && (
              <div className="space-y-2">
                <Label>
                  {newSubCriterion.scopeType === 'family' ? 'Job Family' : 
                   newSubCriterion.scopeType === 'level' ? 'Level' : 'Position'}
                </Label>
                <Select 
                  value={newSubCriterion.scopeValue} 
                  onValueChange={(val) => setNewSubCriterion(prev => ({ ...prev, scopeValue: val }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('step1.mapping.select')} />
                  </SelectTrigger>
                  <SelectContent>
                    {newSubCriterion.scopeType === 'family' && jobFamilies.map((f) => (
                      <SelectItem key={f.id} value={f.name}>{f.name}</SelectItem>
                    ))}
                    {newSubCriterion.scopeType === 'level' && allLevels.map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                    {newSubCriterion.scopeType === 'position' && allPositions.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button onClick={handleAddSubCriterion} disabled={!newSubCriterion.name.trim()}>
              {t('common:actions.add')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Accordion type="multiple" defaultValue={['skills', 'effort', 'responsibility', 'workingConditions']} className="space-y-4">
        {dimensions.map((dimension) => (
          <AccordionItem
            key={dimension.id}
            value={dimension.id}
            className="rounded-lg border border-border bg-card card-shadow"
          >
            <AccordionTrigger className="px-6 py-4 hover:no-underline">
              <div className="flex items-center justify-between w-full pr-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {dimension.icon}
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-foreground">{dimension.name}</h3>
                    <p className="text-sm text-muted-foreground">{dimension.description}</p>
                  </div>
                </div>
                <Badge variant="outline">
                  {t('step3.subCriteria', { count: dimension.subCriteria.length })}
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <div className="space-y-3">
                {dimension.subCriteria.map((subCriterion) => (
                  <div
                    key={subCriterion.id}
                    className="rounded-lg border border-border p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          {editingSubCriterion === subCriterion.id ? (
                            <Input
                              value={subCriterion.name}
                              onChange={(e) =>
                                handleSubCriterionChange(dimension.id, subCriterion.id, 'name', e.target.value)
                              }
                              className="h-8 max-w-xs"
                            />
                          ) : (
                            <span className="font-medium text-foreground">
                              {subCriterion.name}
                            </span>
                          )}
                          <Badge 
                            variant="outline" 
                            className={`text-xs gap-1 ${getScopeBadgeVariant(subCriterion.scope.type)}`}
                          >
                            {getScopeIcon(subCriterion.scope.type)}
                            {getScopeLabel(subCriterion.scope)}
                          </Badge>
                        </div>
                        
                        {editingSubCriterion === subCriterion.id ? (
                          <Textarea
                            value={subCriterion.description}
                            onChange={(e) =>
                              handleSubCriterionChange(dimension.id, subCriterion.id, 'description', e.target.value)
                            }
                            className="min-h-[60px]"
                          />
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            {subCriterion.description}
                          </p>
                        )}

                        {/* Scope Selection when editing */}
                        {editingSubCriterion === subCriterion.id && (
                          <div className="flex items-center gap-3 pt-2">
                            <span className="text-sm font-medium">{t('step3.scope')}:</span>
                            <Select 
                              value={subCriterion.scope.type} 
                              onValueChange={(val) => handleScopeChange(dimension.id, subCriterion.id, val as any)}
                            >
                              <SelectTrigger className="w-[180px] h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">{t('step3.scopeAll')}</SelectItem>
                                <SelectItem value="family">{t('step3.scopeFamily')}</SelectItem>
                                <SelectItem value="level">{t('step3.scopeLevel')}</SelectItem>
                                <SelectItem value="position">{t('step3.scopePosition')}</SelectItem>
                              </SelectContent>
                            </Select>
                            {subCriterion.scope.type !== 'all' && (
                              <Select 
                                value={subCriterion.scope.value || ''} 
                                onValueChange={(val) => handleScopeChange(dimension.id, subCriterion.id, subCriterion.scope.type, val)}
                              >
                                <SelectTrigger className="w-[150px] h-8">
                                  <SelectValue placeholder={t('step1.mapping.select')} />
                                </SelectTrigger>
                                <SelectContent>
                                  {subCriterion.scope.type === 'family' && jobFamilies.map((f) => (
                                    <SelectItem key={f.id} value={f.name}>{f.name}</SelectItem>
                                  ))}
                                  {subCriterion.scope.type === 'level' && allLevels.map((l) => (
                                    <SelectItem key={l} value={l}>{l}</SelectItem>
                                  ))}
                                  {subCriterion.scope.type === 'position' && allPositions.map((p) => (
                                    <SelectItem key={p} value={p}>{p}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setEditingSubCriterion(
                              editingSubCriterion === subCriterion.id ? null : subCriterion.id
                            )
                          }
                        >
                          {editingSubCriterion === subCriterion.id ? (
                            <>
                              <Check className="mr-1 h-4 w-4" />
                              {t('common:actions.save')}
                            </>
                          ) : (
                            <>
                              <Pencil className="mr-1 h-4 w-4" />
                              {t('common:actions.edit')}
                            </>
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => handleDeleteSubCriterion(dimension.id, subCriterion.id)}
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                <Button variant="outline" size="sm" className="mt-2" onClick={() => openAddDialog(dimension.id)}>
                  <Plus className="mr-1 h-4 w-4" />
                  {t('step3.addSubCriterion')}
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
