import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useWizard } from '@/contexts/WizardContext';
import { 
  CriteriaDimension, DimensionEvaluation, defaultCriteriaDimensions, dimensionColors 
} from '@/types/criteria';
import { SubCriteriaEditor } from '@/components/job-architecture/SubCriteriaEditor';
import { CriteriaLevelEditor } from '@/components/job-architecture/CriteriaLevelEditor';
import { ProfileExportShare } from '@/components/job-architecture/ProfileExportShare';
import { 
  ArrowLeft, Building2, Users, Layers, Edit, ChevronRight, Plus, Pencil, Trash2,
  AlertTriangle, CheckCircle2, ArrowUpDown, Euro, Target, FileText,
  ChevronUp, ChevronDown, Brain, Dumbbell, Shield, Factory, Info, Save, Settings
} from 'lucide-react';

// Mock salary bands per level
const salaryBands: Record<string, Record<string, { min: number; mid: number; max: number }>> = {
  'Engineering': {
    'Junior': { min: 45000, mid: 52500, max: 60000 },
    'Mid-Level': { min: 55000, mid: 65000, max: 75000 },
    'Senior': { min: 70000, mid: 82500, max: 95000 },
    'Lead': { min: 90000, mid: 105000, max: 120000 },
  },
  'Sales': {
    'Junior': { min: 40000, mid: 47500, max: 55000 },
    'Senior': { min: 55000, mid: 65000, max: 75000 },
    'Manager': { min: 75000, mid: 87500, max: 100000 },
  },
  'HR': {
    'Specialist': { min: 42000, mid: 49000, max: 56000 },
    'Manager': { min: 65000, mid: 75000, max: 85000 },
  },
};

// Mock employee counts
const employeeCounts: Record<string, Record<string, { male: number; female: number; diverse: number }>> = {
  'Engineering': {
    'Junior': { male: 8, female: 6, diverse: 0 },
    'Mid-Level': { male: 12, female: 8, diverse: 1 },
    'Senior': { male: 15, female: 7, diverse: 0 },
    'Lead': { male: 4, female: 2, diverse: 0 },
  },
  'Sales': {
    'Junior': { male: 5, female: 7, diverse: 0 },
    'Senior': { male: 4, female: 3, diverse: 0 },
    'Manager': { male: 2, female: 2, diverse: 0 },
  },
  'HR': {
    'Specialist': { male: 2, female: 5, diverse: 1 },
    'Manager': { male: 1, female: 2, diverse: 0 },
  },
};

// Requirements profile with full sub-criteria evaluations
interface FullProfileData {
  description?: string;
  evaluations: DimensionEvaluation[];
}

const initialProfilesData: Record<string, Record<string, FullProfileData>> = {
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
          { subCriterionId: 's1', value: 4 }, { subCriterionId: 's2', value: 4 }
        ], averageScore: 4 },
        { dimensionId: 'effort', subCriteriaEvaluations: [
          { subCriterionId: 'e1', value: 2 }, { subCriterionId: 'e2', value: 4 }
        ], averageScore: 3 },
        { dimensionId: 'responsibility', subCriteriaEvaluations: [
          { subCriterionId: 'r1', value: 2 }, { subCriterionId: 'r2', value: 2 }, { subCriterionId: 'r3', value: 3 }
        ], averageScore: 2.3 },
        { dimensionId: 'workingConditions', subCriteriaEvaluations: [
          { subCriterionId: 'w1', value: 2 }, { subCriterionId: 'w2', value: 2 }
        ], averageScore: 2 },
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
  'Sales': {
    'Junior': { evaluations: [] },
    'Senior': { evaluations: [] },
    'Manager': { evaluations: [] },
  },
  'HR': {
    'Specialist': { evaluations: [] },
    'Manager': { evaluations: [] },
  },
};

// Sortable header component
interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

function SortableHeader({ 
  label, sortKey, currentSort, onSort, className = '' 
}: { 
  label: string; sortKey: string; currentSort: SortConfig | null; onSort: (key: string) => void; className?: string;
}) {
  const isActive = currentSort?.key === sortKey;
  return (
    <TableHead className={`cursor-pointer hover:bg-muted/50 ${className}`} onClick={() => onSort(sortKey)}>
      <div className="flex items-center gap-1">
        {label}
        {isActive ? (
          currentSort.direction === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
        ) : (
          <ArrowUpDown className="h-4 w-4 text-muted-foreground/50" />
        )}
      </div>
    </TableHead>
  );
}

export default function JobArchitecturePage() {
  const navigate = useNavigate();
  const { jobFamilies, setJobFamilies } = useWizard();
  
  // Criteria dimensions state (can be customized by company)
  const [criteriaDimensions, setCriteriaDimensions] = useState<CriteriaDimension[]>(defaultCriteriaDimensions);
  const [profilesData, setProfilesData] = useState(initialProfilesData);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  
  // Dialog states
  const [selectedJob, setSelectedJob] = useState<{ family: string; level: string } | null>(null);
  const [isJobDetailOpen, setIsJobDetailOpen] = useState(false);
  const [isAddPositionOpen, setIsAddPositionOpen] = useState(false);
  const [isEditFamilyOpen, setIsEditFamilyOpen] = useState(false);
  const [isEditLevelOpen, setIsEditLevelOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isCriteriaGuideOpen, setIsCriteriaGuideOpen] = useState(false);
  const [editingFamily, setEditingFamily] = useState<{ id: string; name: string } | null>(null);
  const [editingLevel, setEditingLevel] = useState<{ familyId: string; levelId: string; name: string } | null>(null);
  const [editingProfile, setEditingProfile] = useState<{ 
    family: string; 
    level: string; 
    description: string;
    evaluations: DimensionEvaluation[];
  } | null>(null);
  
  const [newPosition, setNewPosition] = useState({
    title: '', jobFamily: '', jobLevel: '', salaryMin: 40000, salaryMid: 50000, salaryMax: 60000, description: '',
  });

  const handleSort = (key: string) => {
    setSortConfig(current => ({
      key, direction: current?.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getTotalEmployees = (familyName: string) => {
    const family = employeeCounts[familyName];
    if (!family) return 0;
    return Object.values(family).reduce((sum, level) => sum + level.male + level.female + level.diverse, 0);
  };

  const getLevelEmployees = (familyName: string, levelName: string) => {
    const count = employeeCounts[familyName]?.[levelName];
    if (!count) return { total: 0, male: 0, female: 0, diverse: 0 };
    return { ...count, total: count.male + count.female + count.diverse };
  };

  const getSalaryBand = (familyName: string, levelName: string) => {
    return salaryBands[familyName]?.[levelName] || { min: 0, mid: 0, max: 0 };
  };

  const getProfileData = (familyName: string, levelName: string): FullProfileData | null => {
    return profilesData[familyName]?.[levelName] || null;
  };

  const getAverageScore = (evaluations: DimensionEvaluation[]): number => {
    if (evaluations.length === 0) return 0;
    const totalAvg = evaluations.reduce((sum, e) => sum + e.averageScore, 0);
    return Math.round((totalAvg / evaluations.length) * 10) / 10;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
  };

  const getMissingInfo = (familyName: string, levelName: string) => {
    const missing: string[] = [];
    if (!salaryBands[familyName]?.[levelName]) missing.push('Gehaltsband');
    const profile = getProfileData(familyName, levelName);
    if (!profile || profile.evaluations.length === 0) missing.push('Anforderungsprofil');
    const counts = getLevelEmployees(familyName, levelName);
    if (counts.total === 0) missing.push('Mitarbeiter');
    return missing;
  };

  const overviewData = useMemo(() => {
    const data = jobFamilies.flatMap((family) =>
      family.levels.map((level) => {
        const counts = getLevelEmployees(family.name, level.name);
        const band = getSalaryBand(family.name, level.name);
        const profile = getProfileData(family.name, level.name);
        const missing = getMissingInfo(family.name, level.name);
        const ratio = counts.total > 0 ? Math.round((counts.female / counts.total) * 100) : 0;
        const avgScore = profile ? getAverageScore(profile.evaluations) : 0;
        return { familyId: family.id, familyName: family.name, levelId: level.id, levelName: level.name, counts, band, profile, missing, ratio, avgScore };
      })
    );

    if (!sortConfig) return data;

    return [...data].sort((a, b) => {
      let comparison = 0;
      switch (sortConfig.key) {
        case 'family': comparison = a.familyName.localeCompare(b.familyName); break;
        case 'level': comparison = a.levelName.localeCompare(b.levelName); break;
        case 'employees': comparison = a.counts.total - b.counts.total; break;
        case 'salaryMin': comparison = a.band.min - b.band.min; break;
        case 'salaryMax': comparison = a.band.max - b.band.max; break;
        case 'ratio': comparison = a.ratio - b.ratio; break;
        case 'status': comparison = b.missing.length - a.missing.length; break;
      }
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [jobFamilies, sortConfig, profilesData]);

  const handleJobClick = (family: string, level: string) => {
    setSelectedJob({ family, level });
    setIsJobDetailOpen(true);
  };

  const handleEditProfile = (family: string, level: string) => {
    const existing = getProfileData(family, level);
    setEditingProfile({
      family, level,
      description: existing?.description || '',
      evaluations: existing?.evaluations || []
    });
    setIsEditProfileOpen(true);
  };

  const handleSaveProfile = () => {
    if (!editingProfile) return;
    setProfilesData(prev => ({
      ...prev,
      [editingProfile.family]: { 
        ...prev[editingProfile.family], 
        [editingProfile.level]: {
          description: editingProfile.description,
          evaluations: editingProfile.evaluations
        }
      }
    }));
    setIsEditProfileOpen(false);
    setEditingProfile(null);
  };

  const handleAddFamily = (name: string) => {
    if (name.trim()) {
      setJobFamilies([...jobFamilies, { id: `fam-${Date.now()}`, name: name.trim(), levels: [] }]);
    }
  };

  const handleUpdateFamily = () => {
    if (editingFamily) {
      setJobFamilies(jobFamilies.map(f => f.id === editingFamily.id ? { ...f, name: editingFamily.name } : f));
      setEditingFamily(null);
      setIsEditFamilyOpen(false);
    }
  };

  const handleDeleteFamily = (familyId: string) => {
    setJobFamilies(jobFamilies.filter(f => f.id !== familyId));
  };

  const handleAddLevel = (familyId: string, levelName: string) => {
    if (levelName.trim()) {
      setJobFamilies(jobFamilies.map(f => 
        f.id === familyId ? { ...f, levels: [...f.levels, { id: `lvl-${Date.now()}`, name: levelName.trim() }] } : f
      ));
    }
  };

  const handleUpdateLevel = () => {
    if (editingLevel) {
      setJobFamilies(jobFamilies.map(f => 
        f.id === editingLevel.familyId 
          ? { ...f, levels: f.levels.map(l => l.id === editingLevel.levelId ? { ...l, name: editingLevel.name } : l) }
          : f
      ));
      setEditingLevel(null);
      setIsEditLevelOpen(false);
    }
  };

  const handleDeleteLevel = (familyId: string, levelId: string) => {
    setJobFamilies(jobFamilies.map(f => f.id === familyId ? { ...f, levels: f.levels.filter(l => l.id !== levelId) } : f));
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="mr-2 h-4 w-4" />Dashboard
          </Button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Jobarchitektur</h1>
              <p className="mt-1 text-muted-foreground">Übersicht der Job Families, Levels und Positionen</p>
            </div>
            <div className="flex gap-2">
              <Dialog open={isAddPositionOpen} onOpenChange={setIsAddPositionOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline"><Plus className="mr-2 h-4 w-4" />Neue Position</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Neue Position anlegen</DialogTitle>
                    <DialogDescription>Erstellen und bewerten Sie eine neue Position</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-6 py-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Positionsbezeichnung</Label>
                        <Input value={newPosition.title} onChange={(e) => setNewPosition({ ...newPosition, title: e.target.value })} placeholder="z.B. Software Engineer" />
                      </div>
                      <div className="space-y-2">
                        <Label>Job Family</Label>
                        <Select value={newPosition.jobFamily} onValueChange={(val) => setNewPosition({ ...newPosition, jobFamily: val })}>
                          <SelectTrigger><SelectValue placeholder="Auswählen..." /></SelectTrigger>
                          <SelectContent>{jobFamilies.map(f => <SelectItem key={f.id} value={f.name}>{f.name}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Job Level</Label>
                        <Select value={newPosition.jobLevel} onValueChange={(val) => setNewPosition({ ...newPosition, jobLevel: val })}>
                          <SelectTrigger><SelectValue placeholder="Auswählen..." /></SelectTrigger>
                          <SelectContent>{jobFamilies.find(f => f.name === newPosition.jobFamily)?.levels.map(l => <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>) || []}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Beschreibung</Label>
                        <Input value={newPosition.description} onChange={(e) => setNewPosition({ ...newPosition, description: e.target.value })} placeholder="Kurzbeschreibung" />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="font-medium flex items-center gap-2"><Euro className="h-4 w-4" />Gehaltsband</h4>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2"><Label>Minimum</Label><Input type="number" value={newPosition.salaryMin} onChange={(e) => setNewPosition({ ...newPosition, salaryMin: Number(e.target.value) })} /></div>
                        <div className="space-y-2"><Label>Mittelwert</Label><Input type="number" value={newPosition.salaryMid} onChange={(e) => setNewPosition({ ...newPosition, salaryMid: Number(e.target.value) })} /></div>
                        <div className="space-y-2"><Label>Maximum</Label><Input type="number" value={newPosition.salaryMax} onChange={(e) => setNewPosition({ ...newPosition, salaryMax: Number(e.target.value) })} /></div>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddPositionOpen(false)}>Abbrechen</Button>
                    <Button onClick={() => setIsAddPositionOpen(false)}>Position erstellen</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button onClick={() => navigate('/wizard')}><Edit className="mr-2 h-4 w-4" />Architektur bearbeiten</Button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10"><Building2 className="h-6 w-6 text-primary" /></div>
                <div><p className="text-sm text-muted-foreground">Job Families</p><p className="text-2xl font-bold">{jobFamilies.length}</p></div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary/10"><Layers className="h-6 w-6 text-secondary" /></div>
                <div><p className="text-sm text-muted-foreground">Job Levels</p><p className="text-2xl font-bold">{jobFamilies.reduce((sum, fam) => sum + fam.levels.length, 0)}</p></div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-warning/10"><Users className="h-6 w-6 text-warning" /></div>
                <div><p className="text-sm text-muted-foreground">Vergleichsgruppen</p><p className="text-2xl font-bold">{jobFamilies.reduce((sum, fam) => sum + fam.levels.length, 0)}</p></div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger/10"><AlertTriangle className="h-6 w-6 text-danger" /></div>
                <div><p className="text-sm text-muted-foreground">Unvollständig</p><p className="text-2xl font-bold">{overviewData.filter(d => d.missing.length > 0).length}</p></div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Übersicht</TabsTrigger>
              <TabsTrigger value="families">Job Families</TabsTrigger>
              <TabsTrigger value="profiles">Anforderungsprofile</TabsTrigger>
              <TabsTrigger value="criteria">Bewertungskriterien</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview">
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>Vergleichsgruppen-Übersicht</CardTitle>
                  <CardDescription>Alle Kombinationen mit Gehaltsband und Status</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <SortableHeader label="Job Family" sortKey="family" currentSort={sortConfig} onSort={handleSort} />
                        <SortableHeader label="Level" sortKey="level" currentSort={sortConfig} onSort={handleSort} />
                        <SortableHeader label="MA" sortKey="employees" currentSort={sortConfig} onSort={handleSort} className="text-center" />
                        <SortableHeader label="Gehalt Min" sortKey="salaryMin" currentSort={sortConfig} onSort={handleSort} className="text-right" />
                        <TableHead className="text-right">Gehalt Mid</TableHead>
                        <SortableHeader label="Gehalt Max" sortKey="salaryMax" currentSort={sortConfig} onSort={handleSort} className="text-right" />
                        <TableHead className="text-center">Profil</TableHead>
                        <SortableHeader label="Status" sortKey="status" currentSort={sortConfig} onSort={handleSort} className="text-center" />
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {overviewData.map((row, index) => (
                        <TableRow key={`${row.familyId}-${row.levelId}`} className={`cursor-pointer hover:bg-accent ${index % 2 === 1 ? 'bg-table-row-alt' : ''}`} onClick={() => handleJobClick(row.familyName, row.levelName)}>
                          <TableCell className="font-medium">{row.familyName}</TableCell>
                          <TableCell>{row.levelName}</TableCell>
                          <TableCell className="text-center font-mono">{row.counts.total}</TableCell>
                          <TableCell className="text-right font-mono text-sm">{row.band.min > 0 ? formatCurrency(row.band.min) : '-'}</TableCell>
                          <TableCell className="text-right font-mono text-sm">{row.band.mid > 0 ? formatCurrency(row.band.mid) : '-'}</TableCell>
                          <TableCell className="text-right font-mono text-sm">{row.band.max > 0 ? formatCurrency(row.band.max) : '-'}</TableCell>
                          <TableCell className="text-center">
                            {row.avgScore > 0 ? (
                              <Badge variant="outline">{row.avgScore.toFixed(1)}/5</Badge>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {row.missing.length === 0 ? (
                              <Badge variant="outline" className="bg-success/10 text-success border-success/20"><CheckCircle2 className="mr-1 h-3 w-3" />OK</Badge>
                            ) : (
                              <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20"><AlertTriangle className="mr-1 h-3 w-3" />{row.missing.length} fehlt</Badge>
                            )}
                          </TableCell>
                          <TableCell><ChevronRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Job Families Tab */}
            <TabsContent value="families">
              <Card className="card-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div><CardTitle>Job Families & Levels</CardTitle><CardDescription>Bearbeiten Sie Families und Levels</CardDescription></div>
                    <Dialog>
                      <DialogTrigger asChild><Button size="sm"><Plus className="mr-2 h-4 w-4" />Neue Family</Button></DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Neue Job Family</DialogTitle></DialogHeader>
                        <div className="space-y-4 py-4"><div className="space-y-2"><Label>Name</Label><Input id="newFamilyName" placeholder="z.B. Marketing, Finance" /></div></div>
                        <DialogFooter><Button onClick={() => { const input = document.getElementById('newFamilyName') as HTMLInputElement; handleAddFamily(input?.value || ''); }}>Erstellen</Button></DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <Accordion type="multiple" className="w-full">
                    {jobFamilies.map((family) => (
                      <AccordionItem key={family.id} value={family.id}>
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex flex-1 items-center justify-between pr-4">
                            <div className="flex items-center gap-3"><Building2 className="h-5 w-5 text-primary" /><span className="text-lg font-semibold">{family.name}</span></div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{family.levels.length} Levels</Badge>
                              <Badge variant="secondary"><Users className="mr-1 h-3 w-3" />{getTotalEmployees(family.name)} MA</Badge>
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); setEditingFamily({ id: family.id, name: family.name }); setIsEditFamilyOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8 text-danger" onClick={(e) => { e.stopPropagation(); handleDeleteFamily(family.id); }}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pl-8">
                            {family.levels.map((level) => {
                              const band = getSalaryBand(family.name, level.name);
                              const counts = getLevelEmployees(family.name, level.name);
                              const missing = getMissingInfo(family.name, level.name);
                              return (
                                <div key={level.id} className="flex items-center justify-between rounded-lg border p-3 cursor-pointer hover:bg-accent" onClick={() => handleJobClick(family.name, level.name)}>
                                  <div className="flex items-center gap-3">
                                    <Layers className="h-4 w-4 text-muted-foreground" />
                                    <span className="font-medium">{level.name}</span>
                                    {missing.length > 0 && <Badge variant="outline" className="bg-warning/10 text-warning text-xs"><AlertTriangle className="mr-1 h-3 w-3" />{missing.join(', ')}</Badge>}
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <span className="text-sm text-muted-foreground">{band.min > 0 ? `${formatCurrency(band.min)} - ${formatCurrency(band.max)}` : 'Kein Gehaltsband'}</span>
                                    <span className="text-sm text-muted-foreground">{counts.total} MA</span>
                                    <div className="flex gap-1">
                                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setEditingLevel({ familyId: family.id, levelId: level.id, name: level.name }); setIsEditLevelOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                                      <Button size="icon" variant="ghost" className="h-7 w-7 text-danger" onClick={(e) => { e.stopPropagation(); handleDeleteLevel(family.id, level.id); }}><Trash2 className="h-3 w-3" /></Button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                            <Dialog>
                              <DialogTrigger asChild><Button variant="outline" size="sm" className="mt-2"><Plus className="mr-2 h-4 w-4" />Level hinzufügen</Button></DialogTrigger>
                              <DialogContent>
                                <DialogHeader><DialogTitle>Neues Level für {family.name}</DialogTitle></DialogHeader>
                                <div className="space-y-4 py-4"><div className="space-y-2"><Label>Name</Label><Input id={`newLevel-${family.id}`} placeholder="z.B. Junior, Senior" /></div></div>
                                <DialogFooter><Button onClick={() => { const input = document.getElementById(`newLevel-${family.id}`) as HTMLInputElement; handleAddLevel(family.id, input?.value || ''); }}>Erstellen</Button></DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Requirements Profiles Tab */}
            <TabsContent value="profiles">
              <Card className="card-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div><CardTitle className="flex items-center gap-2"><Target className="h-5 w-5" />Anforderungsprofile</CardTitle><CardDescription>Übersicht und Bearbeitung aller Bewertungen mit Unterkriterien</CardDescription></div>
                    <Button variant="outline" onClick={() => setIsCriteriaGuideOpen(true)}><Info className="mr-2 h-4 w-4" />Kriterienleitfaden</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Job Family</TableHead>
                        <TableHead>Level</TableHead>
                        <TableHead className="text-center">
                          <TooltipProvider><Tooltip><TooltipTrigger className="flex items-center gap-1 mx-auto"><Brain className="h-4 w-4 text-blue-600" /><span>Kenntn.</span></TooltipTrigger><TooltipContent>Kenntnisse & Fähigkeiten</TooltipContent></Tooltip></TooltipProvider>
                        </TableHead>
                        <TableHead className="text-center">
                          <TooltipProvider><Tooltip><TooltipTrigger className="flex items-center gap-1 mx-auto"><Dumbbell className="h-4 w-4 text-orange-600" /><span>Belast.</span></TooltipTrigger><TooltipContent>Belastung & Anstrengung</TooltipContent></Tooltip></TooltipProvider>
                        </TableHead>
                        <TableHead className="text-center">
                          <TooltipProvider><Tooltip><TooltipTrigger className="flex items-center gap-1 mx-auto"><Shield className="h-4 w-4 text-purple-600" /><span>Verantw.</span></TooltipTrigger><TooltipContent>Verantwortung</TooltipContent></Tooltip></TooltipProvider>
                        </TableHead>
                        <TableHead className="text-center">
                          <TooltipProvider><Tooltip><TooltipTrigger className="flex items-center gap-1 mx-auto"><Factory className="h-4 w-4 text-green-600" /><span>Arb.bed.</span></TooltipTrigger><TooltipContent>Arbeitsbedingungen</TooltipContent></Tooltip></TooltipProvider>
                        </TableHead>
                        <TableHead className="text-center">Gesamt</TableHead>
                        <TableHead>Beschreibung</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {overviewData.map((row, index) => {
                        const profile = row.profile;
                        const hasEvaluations = profile && profile.evaluations.length > 0;
                        
                        const getScore = (dimId: string) => {
                          const dim = profile?.evaluations.find(e => e.dimensionId === dimId);
                          return dim?.averageScore || 0;
                        };
                        
                        return (
                          <TableRow key={`profile-${row.familyId}-${row.levelId}`} className={index % 2 === 1 ? 'bg-table-row-alt' : ''}>
                            <TableCell className="font-medium">{row.familyName}</TableCell>
                            <TableCell>{row.levelName}</TableCell>
                            <TableCell className="text-center">{hasEvaluations ? <div className="flex items-center justify-center"><div className="flex gap-0.5">{[1,2,3,4,5].map(i => <div key={i} className={`h-2 w-2 rounded-full ${i <= getScore('skills') ? 'bg-blue-500' : 'bg-muted'}`} />)}</div></div> : <span className="text-muted-foreground">-</span>}</TableCell>
                            <TableCell className="text-center">{hasEvaluations ? <div className="flex items-center justify-center"><div className="flex gap-0.5">{[1,2,3,4,5].map(i => <div key={i} className={`h-2 w-2 rounded-full ${i <= getScore('effort') ? 'bg-orange-500' : 'bg-muted'}`} />)}</div></div> : <span className="text-muted-foreground">-</span>}</TableCell>
                            <TableCell className="text-center">{hasEvaluations ? <div className="flex items-center justify-center"><div className="flex gap-0.5">{[1,2,3,4,5].map(i => <div key={i} className={`h-2 w-2 rounded-full ${i <= getScore('responsibility') ? 'bg-purple-500' : 'bg-muted'}`} />)}</div></div> : <span className="text-muted-foreground">-</span>}</TableCell>
                            <TableCell className="text-center">{hasEvaluations ? <div className="flex items-center justify-center"><div className="flex gap-0.5">{[1,2,3,4,5].map(i => <div key={i} className={`h-2 w-2 rounded-full ${i <= getScore('workingConditions') ? 'bg-green-500' : 'bg-muted'}`} />)}</div></div> : <span className="text-muted-foreground">-</span>}</TableCell>
                            <TableCell className="text-center"><Badge variant={hasEvaluations ? "default" : "outline"} className={hasEvaluations ? "" : "text-muted-foreground"}>{hasEvaluations ? `${row.avgScore.toFixed(1)}/5` : '-'}</Badge></TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{profile?.description || <span className="italic">Keine Beschreibung</span>}</TableCell>
                            <TableCell><Button size="sm" variant="outline" onClick={() => handleEditProfile(row.familyName, row.levelName)}><Pencil className="mr-1 h-3 w-3" />Bearbeiten</Button></TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Criteria Tab */}
            <TabsContent value="criteria">
              <div className="space-y-6">
                <Card className="border-primary/20 bg-primary/5">
                  <CardContent className="flex items-start gap-4 pt-6">
                    <Info className="h-6 w-6 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-foreground">EU-Richtlinie zur Entgelttransparenz (Art. 4 & 6)</h3>
                      <p className="text-sm text-muted-foreground mt-1">Die Bewertung basiert auf vier geschlechtsneutralen Dimensionen. Jede Dimension hat gesetzlich vorgeschriebene Unterkriterien (müssen bewertet werden) und optionale Unterkriterien (können ergänzt werden).</p>
                    </div>
                  </CardContent>
                </Card>

                <CriteriaLevelEditor
                  dimensions={criteriaDimensions}
                  onDimensionsChange={setCriteriaDimensions}
                />

                <Card className="card-shadow">
                  <CardHeader>
                    <CardTitle>Profilvergleich über alle Positionen</CardTitle>
                    <CardDescription>Visualisierung der Anforderungsprofile nach Dimension</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <div className="min-w-[600px]">
                        <div className="grid grid-cols-5 gap-2 mb-4 text-sm font-medium text-center">
                          <div></div>
                          <div className="flex items-center justify-center gap-1 text-blue-600"><Brain className="h-4 w-4" /> Kenntn.</div>
                          <div className="flex items-center justify-center gap-1 text-orange-600"><Dumbbell className="h-4 w-4" /> Belast.</div>
                          <div className="flex items-center justify-center gap-1 text-purple-600"><Shield className="h-4 w-4" /> Verantw.</div>
                          <div className="flex items-center justify-center gap-1 text-green-600"><Factory className="h-4 w-4" /> Arb.bed.</div>
                        </div>
                        {overviewData.filter(d => d.profile && d.profile.evaluations.length > 0).map((row) => {
                          const getScore = (dimId: string) => row.profile?.evaluations.find(e => e.dimensionId === dimId)?.averageScore || 0;
                          return (
                            <div key={`chart-${row.familyId}-${row.levelId}`} className="grid grid-cols-5 gap-2 py-2 border-t items-center">
                              <div className="text-sm font-medium truncate">{row.familyName} - {row.levelName}</div>
                              <div className="flex justify-center"><div className="h-6 bg-blue-500 rounded" style={{ width: `${getScore('skills') * 20}%`, minWidth: '20%' }} /></div>
                              <div className="flex justify-center"><div className="h-6 bg-orange-500 rounded" style={{ width: `${getScore('effort') * 20}%`, minWidth: '20%' }} /></div>
                              <div className="flex justify-center"><div className="h-6 bg-purple-500 rounded" style={{ width: `${getScore('responsibility') * 20}%`, minWidth: '20%' }} /></div>
                              <div className="flex justify-center"><div className="h-6 bg-green-500 rounded" style={{ width: `${getScore('workingConditions') * 20}%`, minWidth: '20%' }} /></div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Job Detail Dialog */}
      <Dialog open={isJobDetailOpen} onOpenChange={setIsJobDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />{selectedJob?.family} - {selectedJob?.level}</DialogTitle>
            <DialogDescription>Kriterien, Gehaltsband und Entwicklung</DialogDescription>
          </DialogHeader>
          {selectedJob && (
            <div className="space-y-6 py-4">
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2"><Euro className="h-4 w-4" />Gehaltsband</h4>
                {(() => {
                  const band = getSalaryBand(selectedJob.family, selectedJob.level);
                  if (band.min === 0) return <div className="text-center py-4 text-muted-foreground"><AlertTriangle className="h-8 w-8 mx-auto mb-2 text-warning" />Kein Gehaltsband definiert</div>;
                  return (
                    <div className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-3 text-center">
                        <div className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">Minimum</p><p className="text-2xl font-bold">{formatCurrency(band.min)}</p></div>
                        <div className="rounded-lg border p-4 bg-primary/5 border-primary/20"><p className="text-sm text-muted-foreground">Mittelwert</p><p className="text-2xl font-bold text-primary">{formatCurrency(band.mid)}</p></div>
                        <div className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">Maximum</p><p className="text-2xl font-bold">{formatCurrency(band.max)}</p></div>
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium flex items-center gap-2"><Target className="h-4 w-4" />Anforderungsprofil</h4>
                  <Button size="sm" variant="outline" onClick={() => handleEditProfile(selectedJob.family, selectedJob.level)}><Pencil className="mr-1 h-3 w-3" />Bearbeiten</Button>
                </div>
                {(() => {
                  const profile = getProfileData(selectedJob.family, selectedJob.level);
                  if (!profile || profile.evaluations.length === 0) return <div className="text-center py-4 text-muted-foreground"><AlertTriangle className="h-8 w-8 mx-auto mb-2 text-warning" /><p>Kein Anforderungsprofil definiert</p><Button size="sm" className="mt-2" onClick={() => handleEditProfile(selectedJob.family, selectedJob.level)}><Plus className="mr-1 h-4 w-4" />Profil erstellen</Button></div>;
                  
                  return (
                    <div className="space-y-4">
                      {profile.description && <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">{profile.description}</p>}
                      
                      {criteriaDimensions.map(dim => {
                        const colors = dimensionColors[dim.id];
                        const dimEval = profile.evaluations.find(e => e.dimensionId === dim.id);
                        const avgScore = dimEval?.averageScore || 0;
                        const levelInfo = dim.levels.find(l => l.level === Math.round(avgScore));
                        
                        return (
                          <div key={dim.id} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className={`p-1 rounded ${colors.bg}`}>
                                  {dim.id === 'skills' && <Brain className={`h-4 w-4 ${colors.text}`} />}
                                  {dim.id === 'effort' && <Dumbbell className={`h-4 w-4 ${colors.text}`} />}
                                  {dim.id === 'responsibility' && <Shield className={`h-4 w-4 ${colors.text}`} />}
                                  {dim.id === 'workingConditions' && <Factory className={`h-4 w-4 ${colors.text}`} />}
                                </div>
                                <span className="font-medium text-sm">{dim.name}</span>
                              </div>
                              <Badge variant="outline" className={`${colors.bg} ${colors.text} border-0`}>{avgScore.toFixed(1)}/5 {levelInfo && `- ${levelInfo.title}`}</Badge>
                            </div>
                            <Progress value={avgScore * 20} className="h-2" />
                            <p className="text-xs text-muted-foreground">{dimEval?.subCriteriaEvaluations.length || 0} Unterkriterien bewertet</p>
                          </div>
                        );
                      })}
                      
                      <div className="pt-3 border-t"><div className="flex justify-between font-medium"><span>Durchschnittspunktzahl</span><span className="text-lg">{getAverageScore(profile.evaluations).toFixed(1)}/5</span></div></div>
                      
                      <ProfileExportShare
                        jobFamily={selectedJob.family}
                        jobLevel={selectedJob.level}
                        description={profile.description}
                        dimensions={criteriaDimensions}
                        evaluations={profile.evaluations}
                      />
                    </div>
                  );
                })()}
              </div>
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2"><Users className="h-4 w-4" />Mitarbeiter in dieser Gruppe</h4>
                {(() => {
                  const counts = getLevelEmployees(selectedJob.family, selectedJob.level);
                  return (
                    <div className="grid gap-4 md:grid-cols-4">
                      <div className="rounded-lg border p-3 text-center"><p className="text-2xl font-bold">{counts.total}</p><p className="text-xs text-muted-foreground">Gesamt</p></div>
                      <div className="rounded-lg border p-3 text-center"><p className="text-2xl font-bold">{counts.male}</p><p className="text-xs text-muted-foreground">Männlich</p></div>
                      <div className="rounded-lg border p-3 text-center"><p className="text-2xl font-bold">{counts.female}</p><p className="text-xs text-muted-foreground">Weiblich</p></div>
                      <div className="rounded-lg border p-3 text-center"><p className="text-2xl font-bold">{counts.diverse}</p><p className="text-xs text-muted-foreground">Divers</p></div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => selectedJob && navigate(`/employees?family=${selectedJob.family}&level=${selectedJob.level}`)}>Mitarbeiter anzeigen</Button>
            <Button onClick={() => setIsJobDetailOpen(false)}>Schließen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Profile Dialog with SubCriteria */}
      <Dialog open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Target className="h-5 w-5" />Anforderungsprofil bearbeiten</DialogTitle>
            <DialogDescription>{editingProfile?.family} - {editingProfile?.level}</DialogDescription>
          </DialogHeader>
          {editingProfile && (
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label>Beschreibung</Label>
                <Textarea 
                  value={editingProfile.description} 
                  onChange={(e) => setEditingProfile({ ...editingProfile, description: e.target.value })} 
                  placeholder="Kurze Beschreibung der Position und ihrer Anforderungen..." 
                  rows={3} 
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-base">Unterkriterien bewerten</Label>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">Gesetzlich</Badge>
                    <span>= Pflichtbewertung</span>
                    <Badge variant="outline">Optional</Badge>
                    <span>= Ergänzend</span>
                  </div>
                </div>
                <SubCriteriaEditor
                  dimensions={criteriaDimensions}
                  evaluations={editingProfile.evaluations}
                  onDimensionsChange={setCriteriaDimensions}
                  onEvaluationsChange={(evals) => setEditingProfile({ ...editingProfile, evaluations: evals })}
                />
              </div>
              
              <div className="rounded-lg bg-muted p-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Gesamtdurchschnitt</span>
                  <span className="text-2xl font-bold">{getAverageScore(editingProfile.evaluations).toFixed(1)}/5</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="flex-col sm:flex-row gap-2">
            {editingProfile && (
              <ProfileExportShare
                jobFamily={editingProfile.family}
                jobLevel={editingProfile.level}
                description={editingProfile.description}
                dimensions={criteriaDimensions}
                evaluations={editingProfile.evaluations}
              />
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsEditProfileOpen(false)}>Abbrechen</Button>
              <Button onClick={handleSaveProfile}><Save className="mr-2 h-4 w-4" />Speichern</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Criteria Guide Dialog */}
      <Dialog open={isCriteriaGuideOpen} onOpenChange={setIsCriteriaGuideOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Leitfaden: Bewertungskriterien</DialogTitle>
            <DialogDescription>Detaillierte Erläuterung der vier Bewertungsdimensionen gemäß EU-Richtlinie</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {criteriaDimensions.map((dim) => {
              const colors = dimensionColors[dim.id];
              return (
                <div key={dim.id} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${colors.bg}`}>
                      {dim.id === 'skills' && <Brain className={`h-5 w-5 ${colors.text}`} />}
                      {dim.id === 'effort' && <Dumbbell className={`h-5 w-5 ${colors.text}`} />}
                      {dim.id === 'responsibility' && <Shield className={`h-5 w-5 ${colors.text}`} />}
                      {dim.id === 'workingConditions' && <Factory className={`h-5 w-5 ${colors.text}`} />}
                    </div>
                    <div><h4 className="font-semibold">{dim.name}</h4><p className="text-sm text-muted-foreground">{dim.description}</p></div>
                  </div>
                  
                  <div className="ml-12 space-y-2">
                    <p className="text-sm font-medium">Unterkriterien:</p>
                    <div className="grid gap-2">
                      {dim.subCriteria.map((sc) => (
                        <div key={sc.id} className="flex items-center gap-2 text-sm">
                          <Badge variant={sc.isLegal ? "secondary" : "outline"} className="text-xs shrink-0">
                            {sc.isLegal ? 'Gesetzlich' : 'Optional'}
                          </Badge>
                          <span className="font-medium">{sc.name}</span>
                          <span className="text-muted-foreground">- {sc.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="ml-12 space-y-2">
                    <p className="text-sm font-medium">Bewertungsskala:</p>
                    <div className="grid gap-2">
                      {dim.levels.map((level) => (
                        <div key={level.level} className="flex items-center gap-3 text-sm">
                          <Badge variant="outline" className={`${colors.bg} ${colors.text} border-0 w-8 justify-center`}>{level.level}</Badge>
                          <span className="font-medium w-40">{level.title}</span>
                          <span className="text-muted-foreground">{level.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <DialogFooter><Button onClick={() => setIsCriteriaGuideOpen(false)}>Schließen</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Family Dialog */}
      <Dialog open={isEditFamilyOpen} onOpenChange={setIsEditFamilyOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Job Family bearbeiten</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4"><div className="space-y-2"><Label>Name</Label><Input value={editingFamily?.name || ''} onChange={(e) => setEditingFamily(prev => prev ? { ...prev, name: e.target.value } : null)} /></div></div>
          <DialogFooter><Button variant="outline" onClick={() => setIsEditFamilyOpen(false)}>Abbrechen</Button><Button onClick={handleUpdateFamily}>Speichern</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Level Dialog */}
      <Dialog open={isEditLevelOpen} onOpenChange={setIsEditLevelOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Level bearbeiten</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4"><div className="space-y-2"><Label>Name</Label><Input value={editingLevel?.name || ''} onChange={(e) => setEditingLevel(prev => prev ? { ...prev, name: e.target.value } : null)} /></div></div>
          <DialogFooter><Button variant="outline" onClick={() => setIsEditLevelOpen(false)}>Abbrechen</Button><Button onClick={handleUpdateLevel}>Speichern</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
