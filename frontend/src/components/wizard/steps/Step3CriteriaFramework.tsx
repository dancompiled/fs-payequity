import { useState } from 'react';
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

const initialDimensions: Dimension[] = [
  {
    id: 'skills',
    name: 'Kompetenzen',
    icon: <Brain className="h-5 w-5" />,
    description: 'Erforderliche fachliche, methodische und soziale Kompetenzen',
    subCriteria: [
      { id: 's1', name: 'Fachliche Qualifikation', description: 'Erforderliche Ausbildung und Zertifizierungen', scope: { type: 'all' } },
      { id: 's2', name: 'Berufserfahrung', description: 'Jahre relevanter Berufserfahrung', scope: { type: 'all' } },
      { id: 's3', name: 'Sprachkenntnisse', description: 'Erforderliche Sprachkenntnisse', scope: { type: 'all' } },
      { id: 's4', name: 'IT-Kenntnisse', description: 'Technische Fähigkeiten und Softwarekenntnisse', scope: { type: 'all' } },
    ],
  },
  {
    id: 'effort',
    name: 'Belastung',
    icon: <Dumbbell className="h-5 w-5" />,
    description: 'Regelmäßige körperliche, geistige und psychische Beanspruchung',
    subCriteria: [
      { id: 'e1', name: 'Physische Belastung', description: 'Körperliche Anforderungen der Tätigkeit', scope: { type: 'all' } },
      { id: 'e2', name: 'Psychische Belastung', description: 'Mentale Anforderungen und Stresslevel', scope: { type: 'all' } },
      { id: 'e3', name: 'Arbeitsintensität', description: 'Arbeitstempo und Deadlines', scope: { type: 'all' } },
    ],
  },
  {
    id: 'responsibility',
    name: 'Verantwortung',
    icon: <Shield className="h-5 w-5" />,
    description: 'Umfang der Verantwortung für Aufgaben, Entscheidungen und Ressourcen',
    subCriteria: [
      { id: 'r1', name: 'Personalverantwortung', description: 'Anzahl direkt unterstellter Mitarbeiter', scope: { type: 'all' } },
      { id: 'r2', name: 'Budgetverantwortung', description: 'Höhe des verwalteten Budgets', scope: { type: 'all' } },
      { id: 'r3', name: 'Strategische Verantwortung', description: 'Einfluss auf Unternehmensstrategie', scope: { type: 'level', value: 'Senior' } },
      { id: 'r4', name: 'Kundenverantwortung', description: 'Direkte Kundenbeziehungen', scope: { type: 'family', value: 'Sales' } },
    ],
  },
  {
    id: 'workingConditions',
    name: 'Arbeitsbedingungen',
    icon: <Factory className="h-5 w-5" />,
    description: 'Äußere und organisatorische Bedingungen der Tätigkeit',
    subCriteria: [
      { id: 'w1', name: 'Arbeitsumgebung', description: 'Physische Arbeitsbedingungen', scope: { type: 'all' } },
      { id: 'w2', name: 'Arbeitszeiten', description: 'Schichtarbeit, Bereitschaft, Überstunden', scope: { type: 'all' } },
      { id: 'w3', name: 'Reisetätigkeit', description: 'Erforderliche Dienstreisen', scope: { type: 'family', value: 'Sales' } },
    ],
  },
];

export default function Step3CriteriaFramework() {
  const { jobFamilies } = useWizard();
  const [dimensions, setDimensions] = useState(initialDimensions);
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
    if (scope.type === 'all') return 'Alle Positionen';
    switch (scope.type) {
      case 'family': return `Family: ${scope.value}`;
      case 'level': return `Level: ${scope.value}`;
      case 'position': return `Position: ${scope.value}`;
      default: return 'Alle Positionen';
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
          Schritt 3: Unterkriterien definieren
        </h2>
        <p className="mt-1 text-muted-foreground">
          Definieren Sie Unterkriterien für jede Dimension und legen Sie deren Geltungsbereich fest.
          Werte werden im nächsten Schritt bei den Anforderungsprofilen vergeben.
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

      {/* Info about workflow */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Workflow: Unterkriterien → Anforderungsprofile</p>
            <p>
              In diesem Schritt definieren Sie <strong>welche Unterkriterien</strong> bewertet werden sollen 
              und <strong>für welche Positionen</strong> sie gelten. Die konkreten <strong>Erwartungswerte (1-5)</strong> werden 
              im nächsten Schritt pro Job Level festgelegt.
            </p>
          </div>
        </div>
      </div>

      {/* Add Sub-Criterion Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Neues Unterkriterium hinzufügen</DialogTitle>
            <DialogDescription>
              Erstellen Sie ein Unterkriterium für die ausgewählte Dimension
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subName">Name</Label>
              <Input
                id="subName"
                value={newSubCriterion.name}
                onChange={(e) => setNewSubCriterion(prev => ({ ...prev, name: e.target.value }))}
                placeholder="z.B. Projektmanagement"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subDescription">Beschreibung</Label>
              <Textarea
                id="subDescription"
                value={newSubCriterion.description}
                onChange={(e) => setNewSubCriterion(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Beschreibung des Unterkriteriums..."
              />
            </div>
            <div className="space-y-2">
              <Label>Geltungsbereich</Label>
              <Select 
                value={newSubCriterion.scopeType} 
                onValueChange={(val) => setNewSubCriterion(prev => ({ ...prev, scopeType: val as any, scopeValue: '' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Positionen</SelectItem>
                  <SelectItem value="family">Bestimmte Job Family</SelectItem>
                  <SelectItem value="level">Bestimmtes Level</SelectItem>
                  <SelectItem value="position">Bestimmte Position</SelectItem>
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
                    <SelectValue placeholder="Auswählen..." />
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
              Abbrechen
            </Button>
            <Button onClick={handleAddSubCriterion} disabled={!newSubCriterion.name.trim()}>
              Hinzufügen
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
                  {dimension.subCriteria.length} Unterkriterien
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
                            <span className="text-sm font-medium">Geltungsbereich:</span>
                            <Select 
                              value={subCriterion.scope.type} 
                              onValueChange={(val) => handleScopeChange(dimension.id, subCriterion.id, val as any)}
                            >
                              <SelectTrigger className="w-[180px] h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">Alle Positionen</SelectItem>
                                <SelectItem value="family">Job Family</SelectItem>
                                <SelectItem value="level">Level</SelectItem>
                                <SelectItem value="position">Position</SelectItem>
                              </SelectContent>
                            </Select>
                            {subCriterion.scope.type !== 'all' && (
                              <Select 
                                value={subCriterion.scope.value || ''} 
                                onValueChange={(val) => handleScopeChange(dimension.id, subCriterion.id, subCriterion.scope.type, val)}
                              >
                                <SelectTrigger className="w-[150px] h-8">
                                  <SelectValue placeholder="Auswählen..." />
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
                              Speichern
                            </>
                          ) : (
                            <>
                              <Pencil className="mr-1 h-4 w-4" />
                              Bearbeiten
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
                  Unterkriterium hinzufügen
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
