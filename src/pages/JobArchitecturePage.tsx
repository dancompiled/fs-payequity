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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { useWizard } from '@/contexts/WizardContext';
import { 
  ArrowLeft, Building2, Users, Layers, Edit, ChevronRight, Plus, Pencil, Trash2,
  AlertTriangle, CheckCircle2, ArrowUpDown, Euro, TrendingUp, Target, FileText,
  ChevronUp, ChevronDown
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

// Mock requirements profile (Anforderungsprofil)
const requirementsProfiles: Record<string, Record<string, { 
  skills: number; 
  effort: number; 
  responsibility: number; 
  workingConditions: number;
  description?: string;
}>> = {
  'Engineering': {
    'Junior': { skills: 2, effort: 2, responsibility: 1, workingConditions: 2, description: 'Einstiegsposition mit Mentoring' },
    'Mid-Level': { skills: 3, effort: 3, responsibility: 2, workingConditions: 2, description: 'Selbstständige Projektarbeit' },
    'Senior': { skills: 4, effort: 3, responsibility: 3, workingConditions: 2, description: 'Technische Führung und Architektur' },
    'Lead': { skills: 5, effort: 4, responsibility: 4, workingConditions: 3, description: 'Teamführung und strategische Planung' },
  },
  'Sales': {
    'Junior': { skills: 2, effort: 3, responsibility: 1, workingConditions: 3 },
    'Senior': { skills: 3, effort: 4, responsibility: 3, workingConditions: 3 },
    'Manager': { skills: 4, effort: 4, responsibility: 4, workingConditions: 3 },
  },
  'HR': {
    'Specialist': { skills: 3, effort: 2, responsibility: 2, workingConditions: 2 },
    'Manager': { skills: 4, effort: 3, responsibility: 4, workingConditions: 2 },
  },
};

// Mock employee counts per level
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

// Sortable header component
interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

function SortableHeader({ 
  label, 
  sortKey, 
  currentSort, 
  onSort, 
  className = '' 
}: { 
  label: string; 
  sortKey: string; 
  currentSort: SortConfig | null; 
  onSort: (key: string) => void;
  className?: string;
}) {
  const isActive = currentSort?.key === sortKey;
  return (
    <TableHead 
      className={`cursor-pointer hover:bg-muted/50 ${className}`}
      onClick={() => onSort(sortKey)}
    >
      <div className="flex items-center gap-1">
        {label}
        {isActive ? (
          currentSort.direction === 'asc' ? 
            <ChevronUp className="h-4 w-4" /> : 
            <ChevronDown className="h-4 w-4" />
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
  
  // Sort state
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  
  // Dialog states
  const [selectedJob, setSelectedJob] = useState<{ family: string; level: string } | null>(null);
  const [isJobDetailOpen, setIsJobDetailOpen] = useState(false);
  const [isAddPositionOpen, setIsAddPositionOpen] = useState(false);
  const [isEditFamilyOpen, setIsEditFamilyOpen] = useState(false);
  const [isEditLevelOpen, setIsEditLevelOpen] = useState(false);
  const [editingFamily, setEditingFamily] = useState<{ id: string; name: string } | null>(null);
  const [editingLevel, setEditingLevel] = useState<{ familyId: string; levelId: string; name: string } | null>(null);
  
  // New position form
  const [newPosition, setNewPosition] = useState({
    title: '',
    jobFamily: '',
    jobLevel: '',
    salaryMin: 40000,
    salaryMid: 50000,
    salaryMax: 60000,
    skills: 2,
    effort: 2,
    responsibility: 2,
    workingConditions: 2,
    description: '',
  });

  const handleSort = (key: string) => {
    setSortConfig(current => ({
      key,
      direction: current?.key === key && current.direction === 'asc' ? 'desc' : 'asc'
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

  const getRequirementsProfile = (familyName: string, levelName: string) => {
    return requirementsProfiles[familyName]?.[levelName] || null;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
  };

  // Check what's missing for each job
  const getMissingInfo = (familyName: string, levelName: string) => {
    const missing: string[] = [];
    if (!salaryBands[familyName]?.[levelName]) missing.push('Gehaltsband');
    if (!requirementsProfiles[familyName]?.[levelName]) missing.push('Anforderungsprofil');
    const counts = getLevelEmployees(familyName, levelName);
    if (counts.total === 0) missing.push('Mitarbeiter');
    return missing;
  };

  // Prepare sorted data for overview table
  const overviewData = useMemo(() => {
    const data = jobFamilies.flatMap((family) =>
      family.levels.map((level) => {
        const counts = getLevelEmployees(family.name, level.name);
        const band = getSalaryBand(family.name, level.name);
        const profile = getRequirementsProfile(family.name, level.name);
        const missing = getMissingInfo(family.name, level.name);
        const ratio = counts.total > 0 ? Math.round((counts.female / counts.total) * 100) : 0;
        
        return {
          familyId: family.id,
          familyName: family.name,
          levelId: level.id,
          levelName: level.name,
          counts,
          band,
          profile,
          missing,
          ratio,
        };
      })
    );

    if (!sortConfig) return data;

    return [...data].sort((a, b) => {
      let comparison = 0;
      
      switch (sortConfig.key) {
        case 'family':
          comparison = a.familyName.localeCompare(b.familyName);
          break;
        case 'level':
          comparison = a.levelName.localeCompare(b.levelName);
          break;
        case 'employees':
          comparison = a.counts.total - b.counts.total;
          break;
        case 'salaryMin':
          comparison = a.band.min - b.band.min;
          break;
        case 'salaryMax':
          comparison = a.band.max - b.band.max;
          break;
        case 'ratio':
          comparison = a.ratio - b.ratio;
          break;
        case 'status':
          comparison = b.missing.length - a.missing.length;
          break;
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [jobFamilies, sortConfig]);

  // Handle opening job detail
  const handleJobClick = (family: string, level: string) => {
    setSelectedJob({ family, level });
    setIsJobDetailOpen(true);
  };

  // Handle adding new family
  const handleAddFamily = (name: string) => {
    if (name.trim()) {
      setJobFamilies([
        ...jobFamilies,
        { id: `fam-${Date.now()}`, name: name.trim(), levels: [] }
      ]);
    }
  };

  // Handle editing family
  const handleUpdateFamily = () => {
    if (editingFamily) {
      setJobFamilies(jobFamilies.map(f => 
        f.id === editingFamily.id ? { ...f, name: editingFamily.name } : f
      ));
      setEditingFamily(null);
      setIsEditFamilyOpen(false);
    }
  };

  // Handle deleting family
  const handleDeleteFamily = (familyId: string) => {
    setJobFamilies(jobFamilies.filter(f => f.id !== familyId));
  };

  // Handle adding new level
  const handleAddLevel = (familyId: string, levelName: string) => {
    if (levelName.trim()) {
      setJobFamilies(jobFamilies.map(f => 
        f.id === familyId 
          ? { ...f, levels: [...f.levels, { id: `lvl-${Date.now()}`, name: levelName.trim() }] }
          : f
      ));
    }
  };

  // Handle updating level
  const handleUpdateLevel = () => {
    if (editingLevel) {
      setJobFamilies(jobFamilies.map(f => 
        f.id === editingLevel.familyId 
          ? { 
              ...f, 
              levels: f.levels.map(l => 
                l.id === editingLevel.levelId ? { ...l, name: editingLevel.name } : l
              ) 
            }
          : f
      ));
      setEditingLevel(null);
      setIsEditLevelOpen(false);
    }
  };

  // Handle deleting level
  const handleDeleteLevel = (familyId: string, levelId: string) => {
    setJobFamilies(jobFamilies.map(f => 
      f.id === familyId 
        ? { ...f, levels: f.levels.filter(l => l.id !== levelId) }
        : f
    ));
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Back Button */}
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Dashboard
          </Button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Jobarchitektur</h1>
              <p className="mt-1 text-muted-foreground">
                Übersicht der Job Families, Levels und Positionen
              </p>
            </div>
            <div className="flex gap-2">
              <Dialog open={isAddPositionOpen} onOpenChange={setIsAddPositionOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    Neue Position
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Neue Position anlegen</DialogTitle>
                    <DialogDescription>
                      Erstellen und bewerten Sie eine neue Position
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-6 py-4">
                    {/* Basic Info */}
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Positionsbezeichnung</Label>
                        <Input 
                          value={newPosition.title}
                          onChange={(e) => setNewPosition({ ...newPosition, title: e.target.value })}
                          placeholder="z.B. Software Engineer"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Job Family</Label>
                        <Select 
                          value={newPosition.jobFamily}
                          onValueChange={(val) => setNewPosition({ ...newPosition, jobFamily: val })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Auswählen..." />
                          </SelectTrigger>
                          <SelectContent>
                            {jobFamilies.map(f => (
                              <SelectItem key={f.id} value={f.name}>{f.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Job Level</Label>
                        <Select 
                          value={newPosition.jobLevel}
                          onValueChange={(val) => setNewPosition({ ...newPosition, jobLevel: val })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Auswählen..." />
                          </SelectTrigger>
                          <SelectContent>
                            {jobFamilies
                              .find(f => f.name === newPosition.jobFamily)
                              ?.levels.map(l => (
                                <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>
                              )) || []}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Beschreibung</Label>
                        <Input 
                          value={newPosition.description}
                          onChange={(e) => setNewPosition({ ...newPosition, description: e.target.value })}
                          placeholder="Kurzbeschreibung der Position"
                        />
                      </div>
                    </div>

                    {/* Salary Band */}
                    <div className="space-y-4">
                      <h4 className="font-medium flex items-center gap-2">
                        <Euro className="h-4 w-4" />
                        Gehaltsband
                      </h4>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                          <Label>Minimum</Label>
                          <Input 
                            type="number"
                            value={newPosition.salaryMin}
                            onChange={(e) => setNewPosition({ ...newPosition, salaryMin: Number(e.target.value) })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Mittelwert</Label>
                          <Input 
                            type="number"
                            value={newPosition.salaryMid}
                            onChange={(e) => setNewPosition({ ...newPosition, salaryMid: Number(e.target.value) })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Maximum</Label>
                          <Input 
                            type="number"
                            value={newPosition.salaryMax}
                            onChange={(e) => setNewPosition({ ...newPosition, salaryMax: Number(e.target.value) })}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Requirements Profile */}
                    <div className="space-y-4">
                      <h4 className="font-medium flex items-center gap-2">
                        <Target className="h-4 w-4" />
                        Anforderungsprofil (1-5)
                      </h4>
                      <div className="space-y-4">
                        {(['skills', 'effort', 'responsibility', 'workingConditions'] as const).map((dim) => (
                          <div key={dim} className="space-y-2">
                            <div className="flex justify-between">
                              <Label>
                                {dim === 'skills' && 'Kenntnisse & Fähigkeiten'}
                                {dim === 'effort' && 'Belastung & Anstrengung'}
                                {dim === 'responsibility' && 'Verantwortung'}
                                {dim === 'workingConditions' && 'Arbeitsbedingungen'}
                              </Label>
                              <span className="text-sm font-medium">{newPosition[dim]}</span>
                            </div>
                            <Slider
                              value={[newPosition[dim]]}
                              onValueChange={([val]) => setNewPosition({ ...newPosition, [dim]: val })}
                              min={1}
                              max={5}
                              step={1}
                              className="w-full"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddPositionOpen(false)}>
                      Abbrechen
                    </Button>
                    <Button onClick={() => {
                      // Add position logic here
                      setIsAddPositionOpen(false);
                    }}>
                      Position erstellen
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              
              <Button onClick={() => navigate('/wizard')}>
                <Edit className="mr-2 h-4 w-4" />
                Architektur bearbeiten
              </Button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Job Families</p>
                  <p className="text-2xl font-bold">{jobFamilies.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary/10">
                  <Layers className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Job Levels</p>
                  <p className="text-2xl font-bold">
                    {jobFamilies.reduce((sum, fam) => sum + fam.levels.length, 0)}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-warning/10">
                  <Users className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vergleichsgruppen</p>
                  <p className="text-2xl font-bold">
                    {jobFamilies.reduce((sum, fam) => sum + fam.levels.length, 0)}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger/10">
                  <AlertTriangle className="h-6 w-6 text-danger" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Unvollständig</p>
                  <p className="text-2xl font-bold">
                    {overviewData.filter(d => d.missing.length > 0).length}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Übersicht</TabsTrigger>
              <TabsTrigger value="families">Job Families</TabsTrigger>
              <TabsTrigger value="profiles">Anforderungsprofile</TabsTrigger>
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
                        <SortableHeader label="W-Anteil" sortKey="ratio" currentSort={sortConfig} onSort={handleSort} className="text-center" />
                        <SortableHeader label="Status" sortKey="status" currentSort={sortConfig} onSort={handleSort} className="text-center" />
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {overviewData.map((row, index) => (
                        <TableRow 
                          key={`${row.familyId}-${row.levelId}`}
                          className={`cursor-pointer hover:bg-accent ${index % 2 === 1 ? 'bg-table-row-alt' : ''}`}
                          onClick={() => handleJobClick(row.familyName, row.levelName)}
                        >
                          <TableCell className="font-medium">{row.familyName}</TableCell>
                          <TableCell>{row.levelName}</TableCell>
                          <TableCell className="text-center font-mono">{row.counts.total}</TableCell>
                          <TableCell className="text-right font-mono text-sm">
                            {row.band.min > 0 ? formatCurrency(row.band.min) : '-'}
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">
                            {row.band.mid > 0 ? formatCurrency(row.band.mid) : '-'}
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">
                            {row.band.max > 0 ? formatCurrency(row.band.max) : '-'}
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-2">
                              <div className="h-2 w-16 overflow-hidden rounded-full bg-muted">
                                <div className="h-full bg-primary" style={{ width: `${row.ratio}%` }} />
                              </div>
                              <span className="text-xs text-muted-foreground w-8">{row.ratio}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            {row.missing.length === 0 ? (
                              <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                OK
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                                <AlertTriangle className="mr-1 h-3 w-3" />
                                {row.missing.length} fehlt
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </TableCell>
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
                    <div>
                      <CardTitle>Job Families & Levels</CardTitle>
                      <CardDescription>Bearbeiten Sie Families und Levels</CardDescription>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Plus className="mr-2 h-4 w-4" />
                          Neue Family
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Neue Job Family</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label>Name</Label>
                            <Input id="newFamilyName" placeholder="z.B. Marketing, Finance" />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button onClick={() => {
                            const input = document.getElementById('newFamilyName') as HTMLInputElement;
                            handleAddFamily(input?.value || '');
                          }}>
                            Erstellen
                          </Button>
                        </DialogFooter>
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
                            <div className="flex items-center gap-3">
                              <Building2 className="h-5 w-5 text-primary" />
                              <span className="text-lg font-semibold">{family.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{family.levels.length} Levels</Badge>
                              <Badge variant="secondary">
                                <Users className="mr-1 h-3 w-3" />
                                {getTotalEmployees(family.name)} MA
                              </Badge>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingFamily({ id: family.id, name: family.name });
                                  setIsEditFamilyOpen(true);
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 text-danger"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteFamily(family.id);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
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
                                <div 
                                  key={level.id}
                                  className="flex items-center justify-between rounded-lg border p-3 cursor-pointer hover:bg-accent"
                                  onClick={() => handleJobClick(family.name, level.name)}
                                >
                                  <div className="flex items-center gap-3">
                                    <Layers className="h-4 w-4 text-muted-foreground" />
                                    <span className="font-medium">{level.name}</span>
                                    {missing.length > 0 && (
                                      <Badge variant="outline" className="bg-warning/10 text-warning text-xs">
                                        <AlertTriangle className="mr-1 h-3 w-3" />
                                        {missing.join(', ')}
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <span className="text-sm text-muted-foreground">
                                      {band.min > 0 ? `${formatCurrency(band.min)} - ${formatCurrency(band.max)}` : 'Kein Gehaltsband'}
                                    </span>
                                    <span className="text-sm text-muted-foreground">{counts.total} MA</span>
                                    <div className="flex gap-1">
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setEditingLevel({ familyId: family.id, levelId: level.id, name: level.name });
                                          setIsEditLevelOpen(true);
                                        }}
                                      >
                                        <Pencil className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 text-danger"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteLevel(family.id, level.id);
                                        }}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" className="mt-2">
                                  <Plus className="mr-2 h-4 w-4" />
                                  Level hinzufügen
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Neues Level für {family.name}</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                  <div className="space-y-2">
                                    <Label>Name</Label>
                                    <Input id={`newLevel-${family.id}`} placeholder="z.B. Junior, Senior" />
                                  </div>
                                </div>
                                <DialogFooter>
                                  <Button onClick={() => {
                                    const input = document.getElementById(`newLevel-${family.id}`) as HTMLInputElement;
                                    handleAddLevel(family.id, input?.value || '');
                                  }}>
                                    Erstellen
                                  </Button>
                                </DialogFooter>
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
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Anforderungsprofile
                  </CardTitle>
                  <CardDescription>Übersicht aller Bewertungskriterien nach Position</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Job Family</TableHead>
                        <TableHead>Level</TableHead>
                        <TableHead className="text-center">Kenntnisse</TableHead>
                        <TableHead className="text-center">Belastung</TableHead>
                        <TableHead className="text-center">Verantwortung</TableHead>
                        <TableHead className="text-center">Arbeitsbedingungen</TableHead>
                        <TableHead className="text-center">Gesamt</TableHead>
                        <TableHead>Beschreibung</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {overviewData.map((row, index) => {
                        const profile = row.profile;
                        const total = profile 
                          ? profile.skills + profile.effort + profile.responsibility + profile.workingConditions 
                          : 0;
                        
                        return (
                          <TableRow 
                            key={`profile-${row.familyId}-${row.levelId}`}
                            className={`cursor-pointer hover:bg-accent ${index % 2 === 1 ? 'bg-table-row-alt' : ''}`}
                            onClick={() => handleJobClick(row.familyName, row.levelName)}
                          >
                            <TableCell className="font-medium">{row.familyName}</TableCell>
                            <TableCell>{row.levelName}</TableCell>
                            <TableCell className="text-center">
                              {profile ? (
                                <div className="flex items-center justify-center gap-1">
                                  <Progress value={profile.skills * 20} className="w-12 h-2" />
                                  <span className="text-xs w-4">{profile.skills}</span>
                                </div>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="text-center">
                              {profile ? (
                                <div className="flex items-center justify-center gap-1">
                                  <Progress value={profile.effort * 20} className="w-12 h-2" />
                                  <span className="text-xs w-4">{profile.effort}</span>
                                </div>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="text-center">
                              {profile ? (
                                <div className="flex items-center justify-center gap-1">
                                  <Progress value={profile.responsibility * 20} className="w-12 h-2" />
                                  <span className="text-xs w-4">{profile.responsibility}</span>
                                </div>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="text-center">
                              {profile ? (
                                <div className="flex items-center justify-center gap-1">
                                  <Progress value={profile.workingConditions * 20} className="w-12 h-2" />
                                  <span className="text-xs w-4">{profile.workingConditions}</span>
                                </div>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="text-center font-mono font-bold">
                              {profile ? total : '-'}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                              {profile?.description || '-'}
                            </TableCell>
                            <TableCell>
                              <Button size="icon" variant="ghost" className="h-8 w-8">
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Job Detail Dialog */}
      <Dialog open={isJobDetailOpen} onOpenChange={setIsJobDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {selectedJob?.family} - {selectedJob?.level}
            </DialogTitle>
            <DialogDescription>
              Kriterien, Gehaltsband und Entwicklung
            </DialogDescription>
          </DialogHeader>
          
          {selectedJob && (
            <div className="space-y-6 py-4">
              {/* Salary Band */}
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Euro className="h-4 w-4" />
                  Gehaltsband
                </h4>
                {(() => {
                  const band = getSalaryBand(selectedJob.family, selectedJob.level);
                  if (band.min === 0) {
                    return (
                      <div className="text-center py-4 text-muted-foreground">
                        <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-warning" />
                        Kein Gehaltsband definiert
                      </div>
                    );
                  }
                  return (
                    <div className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-3 text-center">
                        <div className="rounded-lg border p-4">
                          <p className="text-sm text-muted-foreground">Minimum</p>
                          <p className="text-2xl font-bold">{formatCurrency(band.min)}</p>
                        </div>
                        <div className="rounded-lg border p-4 bg-primary/5 border-primary/20">
                          <p className="text-sm text-muted-foreground">Mittelwert</p>
                          <p className="text-2xl font-bold text-primary">{formatCurrency(band.mid)}</p>
                        </div>
                        <div className="rounded-lg border p-4">
                          <p className="text-sm text-muted-foreground">Maximum</p>
                          <p className="text-2xl font-bold">{formatCurrency(band.max)}</p>
                        </div>
                      </div>
                      <div className="relative h-4 rounded-full bg-muted overflow-hidden">
                        <div 
                          className="absolute h-full bg-gradient-to-r from-primary/30 via-primary to-primary/30"
                          style={{ left: '0%', right: '0%' }}
                        />
                        <div 
                          className="absolute h-6 w-1 bg-primary top-[-4px] rounded"
                          style={{ left: '50%', transform: 'translateX(-50%)' }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{formatCurrency(band.min)}</span>
                        <span>{formatCurrency(band.max)}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Requirements Profile */}
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Anforderungsprofil
                </h4>
                {(() => {
                  const profile = getRequirementsProfile(selectedJob.family, selectedJob.level);
                  if (!profile) {
                    return (
                      <div className="text-center py-4 text-muted-foreground">
                        <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-warning" />
                        Kein Anforderungsprofil definiert
                      </div>
                    );
                  }
                  const dimensions = [
                    { key: 'skills', label: 'Kenntnisse & Fähigkeiten', value: profile.skills },
                    { key: 'effort', label: 'Belastung & Anstrengung', value: profile.effort },
                    { key: 'responsibility', label: 'Verantwortung', value: profile.responsibility },
                    { key: 'workingConditions', label: 'Arbeitsbedingungen', value: profile.workingConditions },
                  ];
                  return (
                    <div className="space-y-3">
                      {profile.description && (
                        <p className="text-sm text-muted-foreground">{profile.description}</p>
                      )}
                      {dimensions.map(dim => (
                        <div key={dim.key} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>{dim.label}</span>
                            <span className="font-medium">{dim.value}/5</span>
                          </div>
                          <Progress value={dim.value * 20} className="h-2" />
                        </div>
                      ))}
                      <div className="pt-2 border-t">
                        <div className="flex justify-between font-medium">
                          <span>Gesamtpunktzahl</span>
                          <span>{profile.skills + profile.effort + profile.responsibility + profile.workingConditions}/20</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Employees */}
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Mitarbeiter in dieser Gruppe
                </h4>
                {(() => {
                  const counts = getLevelEmployees(selectedJob.family, selectedJob.level);
                  return (
                    <div className="grid gap-4 md:grid-cols-4">
                      <div className="rounded-lg border p-3 text-center">
                        <p className="text-2xl font-bold">{counts.total}</p>
                        <p className="text-xs text-muted-foreground">Gesamt</p>
                      </div>
                      <div className="rounded-lg border p-3 text-center">
                        <p className="text-2xl font-bold">{counts.male}</p>
                        <p className="text-xs text-muted-foreground">Männlich</p>
                      </div>
                      <div className="rounded-lg border p-3 text-center">
                        <p className="text-2xl font-bold">{counts.female}</p>
                        <p className="text-xs text-muted-foreground">Weiblich</p>
                      </div>
                      <div className="rounded-lg border p-3 text-center">
                        <p className="text-2xl font-bold">{counts.diverse}</p>
                        <p className="text-xs text-muted-foreground">Divers</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => selectedJob && navigate(`/employees?family=${selectedJob.family}&level=${selectedJob.level}`)}
            >
              Mitarbeiter anzeigen
            </Button>
            <Button onClick={() => setIsJobDetailOpen(false)}>
              Schließen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Family Dialog */}
      <Dialog open={isEditFamilyOpen} onOpenChange={setIsEditFamilyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Job Family bearbeiten</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input 
                value={editingFamily?.name || ''}
                onChange={(e) => setEditingFamily(prev => prev ? { ...prev, name: e.target.value } : null)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditFamilyOpen(false)}>Abbrechen</Button>
            <Button onClick={handleUpdateFamily}>Speichern</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Level Dialog */}
      <Dialog open={isEditLevelOpen} onOpenChange={setIsEditLevelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Level bearbeiten</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input 
                value={editingLevel?.name || ''}
                onChange={(e) => setEditingLevel(prev => prev ? { ...prev, name: e.target.value } : null)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditLevelOpen(false)}>Abbrechen</Button>
            <Button onClick={handleUpdateLevel}>Speichern</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
