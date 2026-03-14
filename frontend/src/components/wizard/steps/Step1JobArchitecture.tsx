import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useWizard } from '@/contexts/WizardContext';
import {
  Plus, Trash2, Building2, Layers, Wand2, CheckCircle,
  AlertTriangle, XCircle, ArrowRight, Lightbulb, Users, Check, Info, MousePointer
} from 'lucide-react';
import { JobFamily, JobLevel } from '@/types/payequity';

interface PositionMapping {
  position: string;
  suggestedFamily: string | null;
  suggestedLevel: string | null;
  assignedFamily: string | null;
  assignedLevel: string | null;
  employeeCount: number;
  source: 'csv' | 'suggested' | 'manual';
  isComplete: boolean;
}

export default function Step1JobArchitecture() {
  const { t } = useTranslation('wizard');
  const { jobFamilies, setJobFamilies, employees, setEmployees } = useWizard();
  const [selectedFamily, setSelectedFamily] = useState<JobFamily | null>(null);
  const [newFamilyName, setNewFamilyName] = useState('');
  const [newLevelName, setNewLevelName] = useState('');
  const [isAddFamilyOpen, setIsAddFamilyOpen] = useState(false);
  const [isAddLevelOpen, setIsAddLevelOpen] = useState(false);
  const [positionMappings, setPositionMappings] = useState<PositionMapping[]>([]);
  const [showPositionMapping, setShowPositionMapping] = useState(false);
  const [hasExtracted, setHasExtracted] = useState(false);

  // Extract unique values from employee data
  const extractedData = useMemo(() => {
    if (employees.length === 0) return { orgUnits: [], jobFamilies: [], jobLevels: [], positions: [] };

    const orgUnits = [...new Set(employees.map(e => e.organizationUnit).filter(Boolean))] as string[];
    const jobFamiliesFromCSV = [...new Set(employees.map(e => e.jobFamily).filter(Boolean))] as string[];
    const jobLevelsFromCSV = [...new Set(employees.map(e => e.jobLevel).filter(Boolean))] as string[];
    const positions = [...new Set(employees.map(e => e.position).filter(Boolean))] as string[];

    return { orgUnits, jobFamilies: jobFamiliesFromCSV, jobLevels: jobLevelsFromCSV, positions };
  }, [employees]);

  // Derive suggested families from org units (first part before /)
  const suggestedFamiliesFromOrgUnits = useMemo(() => {
    return [...new Set(extractedData.orgUnits.map(ou => ou.split('/')[0].trim()))];
  }, [extractedData.orgUnits]);

  // Initialize position mappings from employee data
  useEffect(() => {
    if (employees.length > 0 && positionMappings.length === 0) {
      const positions = [...new Set(employees.map(e => e.position))];
      const mappings: PositionMapping[] = positions.map(position => {
        const emp = employees.find(e => e.position === position);
        const count = employees.filter(e => e.position === position).length;
        
        // Check if CSV has direct family/level
        const hasCSVData = emp?.jobFamily && emp?.jobLevel;
        
        // Suggest from org unit if no CSV data
        let suggestedFamily: string | null = null;
        let suggestedLevel: string | null = null;
        
        if (!hasCSVData && emp?.organizationUnit) {
          suggestedFamily = emp.organizationUnit.split('/')[0].trim();
          // Try to guess level from position title
          const posLower = position.toLowerCase();
          if (posLower.includes('junior') || posLower.includes('jr')) suggestedLevel = 'Junior';
          else if (posLower.includes('senior') || posLower.includes('sr')) suggestedLevel = 'Senior';
          else if (posLower.includes('lead') || posLower.includes('leiter')) suggestedLevel = 'Lead';
          else if (posLower.includes('manager')) suggestedLevel = 'Manager';
          else if (posLower.includes('director') || posLower.includes('direktor')) suggestedLevel = 'Director';
          else suggestedLevel = 'Mid-Level';
        }

        return {
          position,
          suggestedFamily: hasCSVData ? emp.jobFamily! : suggestedFamily,
          suggestedLevel: hasCSVData ? emp.jobLevel! : suggestedLevel,
          assignedFamily: emp?.jobFamily || null,
          assignedLevel: emp?.jobLevel || null,
          employeeCount: count,
          source: hasCSVData ? 'csv' : suggestedFamily ? 'suggested' : 'manual',
          isComplete: Boolean(emp?.jobFamily && emp?.jobLevel)
        };
      });
      setPositionMappings(mappings);
    }
  }, [employees, positionMappings.length]);

  // Calculate mapping progress
  const mappingProgress = useMemo(() => {
    if (positionMappings.length === 0) return { complete: 0, partial: 0, missing: 0, percent: 0 };
    const complete = positionMappings.filter(m => m.assignedFamily && m.assignedLevel).length;
    const partial = positionMappings.filter(m => (m.assignedFamily || m.assignedLevel) && !(m.assignedFamily && m.assignedLevel)).length;
    const missing = positionMappings.filter(m => !m.assignedFamily && !m.assignedLevel).length;
    return { complete, partial, missing, percent: Math.round((complete / positionMappings.length) * 100) };
  }, [positionMappings]);

  // Auto-extract Job Families and Levels from data
  const handleAutoExtract = () => {
    const newFamilies: JobFamily[] = [];
    
    // Priority: Use jobFamily from CSV if available, otherwise derive from org units
    const familyNames = extractedData.jobFamilies.length > 0 
      ? extractedData.jobFamilies 
      : suggestedFamiliesFromOrgUnits;

    // Get levels from CSV or use defaults
    const levelNames = extractedData.jobLevels.length > 0 
      ? extractedData.jobLevels 
      : ['Junior', 'Mid-Level', 'Senior', 'Lead'];

    familyNames.forEach((name, idx) => {
      // Check if family already exists
      if (!jobFamilies.find(f => f.name.toLowerCase() === name.toLowerCase())) {
        newFamilies.push({
          id: `fam-auto-${Date.now()}-${idx}`,
          name,
          levels: levelNames.map((lvl, lvlIdx) => ({
            id: `lvl-auto-${Date.now()}-${idx}-${lvlIdx}`,
            name: lvl
          }))
        });
      }
    });

    if (newFamilies.length > 0) {
      setJobFamilies([...jobFamilies, ...newFamilies]);
    }
    setHasExtracted(true);
  };

  // Apply all suggestions
  const handleApplyAllSuggestions = () => {
    setPositionMappings(prev => prev.map(mapping => ({
      ...mapping,
      assignedFamily: mapping.suggestedFamily || mapping.assignedFamily,
      assignedLevel: mapping.suggestedLevel || mapping.assignedLevel,
      isComplete: Boolean(mapping.suggestedFamily && mapping.suggestedLevel)
    })));
  };

  // Update individual mapping
  const handleUpdateMapping = (position: string, field: 'family' | 'level', value: string) => {
    setPositionMappings(prev => prev.map(mapping => {
      if (mapping.position !== position) return mapping;
      
      const updated = field === 'family' 
        ? { ...mapping, assignedFamily: value, source: 'manual' as const }
        : { ...mapping, assignedLevel: value, source: 'manual' as const };
      
      return {
        ...updated,
        isComplete: Boolean(updated.assignedFamily && updated.assignedLevel)
      };
    }));
  };

  // Apply single suggestion
  const handleApplySuggestion = (position: string) => {
    setPositionMappings(prev => prev.map(mapping => {
      if (mapping.position !== position) return mapping;
      return {
        ...mapping,
        assignedFamily: mapping.suggestedFamily || mapping.assignedFamily,
        assignedLevel: mapping.suggestedLevel || mapping.assignedLevel,
        isComplete: Boolean(mapping.suggestedFamily && mapping.suggestedLevel)
      };
    }));
  };

  // Save mappings back to employees
  const handleSaveMappings = () => {
    const updatedEmployees = employees.map(emp => {
      const mapping = positionMappings.find(m => m.position === emp.position);
      if (mapping && mapping.assignedFamily && mapping.assignedLevel) {
        return {
          ...emp,
          jobFamily: mapping.assignedFamily,
          jobLevel: mapping.assignedLevel
        };
      }
      return emp;
    });
    setEmployees(updatedEmployees);
  };

  // Get levels for a specific family
  const getLevelsForFamily = (familyName: string) => {
    const family = jobFamilies.find(f => f.name === familyName);
    return family?.levels || [];
  };

  const handleAddFamily = () => {
    if (newFamilyName.trim()) {
      const newFamily: JobFamily = {
        id: `fam-${Date.now()}`,
        name: newFamilyName.trim(),
        levels: [],
      };
      setJobFamilies([...jobFamilies, newFamily]);
      setNewFamilyName('');
      setIsAddFamilyOpen(false);
    }
  };

  const handleAddLevel = () => {
    if (selectedFamily && newLevelName.trim()) {
      const updatedFamilies = jobFamilies.map((fam) =>
        fam.id === selectedFamily.id
          ? {
              ...fam,
              levels: [
                ...fam.levels,
                { id: `lvl-${Date.now()}`, name: newLevelName.trim() },
              ],
            }
          : fam
      );
      setJobFamilies(updatedFamilies);
      setNewLevelName('');
      setIsAddLevelOpen(false);
    }
  };

  const handleDeleteFamily = (familyId: string) => {
    setJobFamilies(jobFamilies.filter((f) => f.id !== familyId));
    if (selectedFamily?.id === familyId) {
      setSelectedFamily(null);
    }
  };

  const handleDeleteLevel = (familyId: string, levelId: string) => {
    const updatedFamilies = jobFamilies.map((fam) =>
      fam.id === familyId
        ? { ...fam, levels: fam.levels.filter((l) => l.id !== levelId) }
        : fam
    );
    setJobFamilies(updatedFamilies);
  };

  // Position Mapping View
  if (showPositionMapping) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">
              {t('step1.mapping.title')}
            </h2>
            <p className="mt-1 text-muted-foreground">
              {t('step1.mapping.subtitle')}
            </p>
          </div>
          <Button variant="outline" onClick={() => setShowPositionMapping(false)}>
            {t('step1.mapping.backToFamilies')}
          </Button>
        </div>

        {/* Mapping Progress */}
        <Card className="card-shadow">
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-medium">{t('step1.mapping.progress')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('step1.mapping.progressDesc', { complete: mappingProgress.complete, total: positionMappings.length })}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleApplyAllSuggestions} className="gap-1">
                  <Lightbulb className="h-4 w-4" />
                  {t('step1.mapping.applyAll')}
                </Button>
                <Button size="sm" onClick={handleSaveMappings} disabled={mappingProgress.complete === 0} className="gap-1">
                  <Check className="h-4 w-4" />
                  {t('common:actions.save')}
                </Button>
              </div>
            </div>
            <Progress value={mappingProgress.percent} className="h-2" />
            <div className="flex gap-4 mt-3 text-sm">
              <span className="flex items-center gap-1 text-success">
                <CheckCircle className="h-4 w-4" /> {mappingProgress.complete} {t('step1.mapping.complete')}
              </span>
              <span className="flex items-center gap-1 text-warning">
                <AlertTriangle className="h-4 w-4" /> {mappingProgress.partial} {t('step1.mapping.partial')}
              </span>
              <span className="flex items-center gap-1 text-danger">
                <XCircle className="h-4 w-4" /> {mappingProgress.missing} {t('step1.mapping.missing')}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Info about suggestions */}
        <div className="rounded-lg bg-muted/50 border p-3 flex items-start gap-2">
          <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: t('step1.mapping.suggestionsInfo') }} />
        </div>

        {/* Mapping Table */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle>{t('step1.mapping.tableTitle')}</CardTitle>
            <CardDescription>
              {t('step1.mapping.tableDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {positionMappings.length > 0 ? (
              <div className="overflow-auto max-h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky top-0 bg-card w-12">Status</TableHead>
                      <TableHead className="sticky top-0 bg-card">Position</TableHead>
                      <TableHead className="sticky top-0 bg-card w-20">{t('step1.mapping.employees')}</TableHead>
                      <TableHead className="sticky top-0 bg-card">{t('step1.mapping.suggestion')}</TableHead>
                      <TableHead className="sticky top-0 bg-card">Job Family</TableHead>
                      <TableHead className="sticky top-0 bg-card">Level</TableHead>
                      <TableHead className="sticky top-0 bg-card w-24">{t('step1.mapping.action')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {positionMappings.map((mapping) => (
                      <TableRow 
                        key={mapping.position}
                        className={
                          mapping.isComplete ? '' :
                          mapping.assignedFamily || mapping.assignedLevel ? 'bg-warning/5' : 'bg-danger/5'
                        }
                      >
                        <TableCell>
                          {mapping.isComplete ? (
                            <CheckCircle className="h-5 w-5 text-success" />
                          ) : mapping.assignedFamily || mapping.assignedLevel ? (
                            <AlertTriangle className="h-5 w-5 text-warning" />
                          ) : (
                            <XCircle className="h-5 w-5 text-danger" />
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{mapping.position}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="gap-1">
                            <Users className="h-3 w-3" />
                            {mapping.employeeCount}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {mapping.suggestedFamily && mapping.suggestedLevel ? (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge 
                                    variant={mapping.source === 'csv' ? 'secondary' : 'outline'} 
                                    className="gap-1 cursor-help"
                                  >
                                    <Lightbulb className="h-3 w-3" />
                                    {mapping.suggestedFamily} / {mapping.suggestedLevel}
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  {mapping.source === 'csv' ? t('step1.mapping.fromCsv') : t('step1.mapping.fromOrgUnit')}
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          ) : (
                            <span className="text-muted-foreground text-sm">{t('step1.mapping.noSuggestion')}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Select 
                            value={mapping.assignedFamily || ''} 
                            onValueChange={(val) => handleUpdateMapping(mapping.position, 'family', val)}
                          >
                            <SelectTrigger className="h-8 w-[140px]">
                              <SelectValue placeholder={t('step1.mapping.select')} />
                            </SelectTrigger>
                            <SelectContent>
                              {jobFamilies.map((fam) => (
                                <SelectItem key={fam.id} value={fam.name}>
                                  {fam.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Select 
                            value={mapping.assignedLevel || ''} 
                            onValueChange={(val) => handleUpdateMapping(mapping.position, 'level', val)}
                            disabled={!mapping.assignedFamily}
                          >
                            <SelectTrigger className="h-8 w-[120px]">
                              <SelectValue placeholder={t('step1.mapping.select')} />
                            </SelectTrigger>
                            <SelectContent>
                              {mapping.assignedFamily && getLevelsForFamily(mapping.assignedFamily).map((lvl) => (
                                <SelectItem key={lvl.id} value={lvl.name}>
                                  {lvl.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          {mapping.suggestedFamily && mapping.suggestedLevel && !mapping.isComplete && (
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => handleApplySuggestion(mapping.position)}
                              className="h-8 gap-1"
                            >
                              <Check className="h-3 w-3" />
                              {t('step1.mapping.apply')}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mb-3 text-warning" />
                <p className="font-medium">{t('step1.mapping.noPositions')}</p>
                <p className="text-sm mt-1">{t('step1.mapping.noPositionsHint')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main Families & Levels View
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          {t('step1.title')}
        </h2>
        <p className="mt-1 text-muted-foreground">
          {t('step1.subtitle')}
        </p>
      </div>

      {/* Data Extraction Info */}
      {employees.length > 0 && (
        <Card className="card-shadow border-primary/20 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-start gap-4">
              <div className="rounded-lg bg-primary/10 p-2 shrink-0">
                <Wand2 className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{t('step1.csvDetected')}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-sm">
                  {extractedData.jobFamilies.length > 0 && (
                    <Badge variant="secondary" className="gap-1">
                      <CheckCircle className="h-3 w-3" />
                      {t('step1.jobFamiliesDetected', { count: extractedData.jobFamilies.length })}
                    </Badge>
                  )}
                  {extractedData.jobLevels.length > 0 && (
                    <Badge variant="secondary" className="gap-1">
                      <CheckCircle className="h-3 w-3" />
                      {t('step1.jobLevelsDetected', { count: extractedData.jobLevels.length })}
                    </Badge>
                  )}
                  {extractedData.orgUnits.length > 0 && (
                    <Badge variant="outline" className="gap-1">
                      <Building2 className="h-3 w-3" />
                      {t('step1.orgUnitsDetected', { count: extractedData.orgUnits.length })}
                    </Badge>
                  )}
                  <Badge variant="outline" className="gap-1">
                    <Users className="h-3 w-3" />
                    {t('step1.positionsDetected', { count: extractedData.positions.length })}
                  </Badge>
                </div>
              </div>
              <Button onClick={handleAutoExtract} className="shrink-0 gap-2">
                <Wand2 className="h-4 w-4" />
                {t('step1.autoExtract')}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instruction hint */}
      <div className="rounded-lg bg-muted/50 border p-4 flex items-start gap-3">
        <MousePointer className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-sm">{t('step1.howItWorks')}</p>
          <ol className="text-sm text-muted-foreground mt-1 space-y-1 list-decimal ml-4">
            <li dangerouslySetInnerHTML={{ __html: t('step1.howItWorksStep1') }} />
            <li>{t('step1.howItWorksStep2')}</li>
            <li dangerouslySetInnerHTML={{ __html: t('step1.howItWorksStep3') }} />
          </ol>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Job Families */}
        <Card className="card-shadow">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                {t('step1.jobFamilies')}
              </CardTitle>
              <Dialog open={isAddFamilyOpen} onOpenChange={setIsAddFamilyOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <Plus className="mr-1 h-4 w-4" />
                    {t('common:actions.add')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('step1.newJobFamily')}</DialogTitle>
                    <DialogDescription>
                      {t('step1.newJobFamilyDesc')}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="familyName">Name</Label>
                      <Input
                        id="familyName"
                        value={newFamilyName}
                        onChange={(e) => setNewFamilyName(e.target.value)}
                        placeholder={t('step1.familyNamePlaceholder')}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddFamilyOpen(false)}>
                      {t('common:actions.cancel')}
                    </Button>
                    <Button onClick={handleAddFamily}>{t('step1.create')}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <CardDescription>
              {t('step1.familiesDefined', { count: jobFamilies.length })}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[400px] overflow-auto">
            {jobFamilies.length > 0 ? (
              jobFamilies.map((family) => (
                <div
                  key={family.id}
                  className={`flex items-center justify-between rounded-lg border p-3 cursor-pointer transition-colors ${
                    selectedFamily?.id === family.id
                      ? 'border-primary bg-accent'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedFamily(family)}
                >
                  <div>
                    <span className="font-medium">{family.name}</span>
                    <p className="text-xs text-muted-foreground">{t('step1.levels', { count: family.levels.length })}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {selectedFamily?.id === family.id && (
                      <Badge variant="secondary" className="text-xs">{t('step1.selected')}</Badge>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFamily(family.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-danger" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Building2 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>{t('step1.noFamilies')}</p>
                <p className="text-xs mt-1">{t('step1.noFamiliesHint')}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Job Levels */}
        <Card className="card-shadow">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                {t('step1.jobLevels')}
              </CardTitle>
              <Dialog open={isAddLevelOpen} onOpenChange={setIsAddLevelOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" disabled={!selectedFamily}>
                    <Plus className="mr-1 h-4 w-4" />
                    {t('common:actions.add')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('step1.newLevel')}</DialogTitle>
                    <DialogDescription>
                      {t('step1.newLevelDesc', { family: selectedFamily?.name })}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="levelName">Name</Label>
                      <Input
                        id="levelName"
                        value={newLevelName}
                        onChange={(e) => setNewLevelName(e.target.value)}
                        placeholder={t('step1.levelNamePlaceholder')}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddLevelOpen(false)}>
                      {t('common:actions.cancel')}
                    </Button>
                    <Button onClick={handleAddLevel}>{t('step1.create')}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <CardDescription>
              {selectedFamily ? t('step1.levelsFor', { family: selectedFamily.name }) : t('step1.selectFamily')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[400px] overflow-auto">
            {selectedFamily ? (
              selectedFamily.levels.length > 0 ? (
                selectedFamily.levels.map((level, idx) => (
                  <div
                    key={level.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="w-6 h-6 rounded-full p-0 justify-center">
                        {idx + 1}
                      </Badge>
                      <span className="font-medium">{level.name}</span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => handleDeleteLevel(selectedFamily.id, level.id)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-danger" />
                    </Button>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Layers className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>{t('step1.noLevels')}</p>
                  <p className="text-xs mt-1">{t('step1.noLevelsHint')}</p>
                </div>
              )
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <MousePointer className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="font-medium">{t('step1.selectFamilyPrompt')}</p>
                <p className="text-xs mt-1">{t('step1.selectFamilyHint')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Navigate to Position Mapping */}
      <Card className="card-shadow border-primary/20">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <ArrowRight className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">{t('step1.positionMapping')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('step1.positionMappingDesc')}
                </p>
              </div>
            </div>
            <Button onClick={() => setShowPositionMapping(true)} className="gap-2">
              {t('step1.goToMapping')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
