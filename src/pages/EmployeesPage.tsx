import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useWizard } from '@/contexts/WizardContext';
import { CsvUploadDialog } from '@/components/employees/CsvUploadDialog';
import { Search, Users, ArrowLeft, ChevronRight, Filter, Plus, ChevronUp, ChevronDown, ArrowUpDown, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { toast } from 'sonner';

// Extended mock employee data with salary breakdown and manager
const initialEmployees = [
  { id: 'E001', name: 'Anna Schmidt', gender: 'female', position: 'Senior Developer', jobFamily: 'Engineering', jobLevel: 'Senior', department: 'IT', manager: 'Thomas Fischer', baseSalary: 72000, allowances: 3000, bonuses: 8000, overtimePay: 2000, totalComp: 85000, marketReference: 82000, startDate: '2019-03-15' },
  { id: 'E002', name: 'Max Müller', gender: 'male', position: 'Developer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', department: 'IT', manager: 'Anna Schmidt', baseSalary: 55000, allowances: 2000, bonuses: 6000, overtimePay: 2000, totalComp: 65000, marketReference: 63000, startDate: '2021-06-01' },
  { id: 'E003', name: 'Lisa Weber', gender: 'female', position: 'Sales Manager', jobFamily: 'Sales', jobLevel: 'Manager', department: 'Sales', manager: null, baseSalary: 75000, allowances: 5000, bonuses: 10000, overtimePay: 2000, totalComp: 92000, marketReference: 95000, startDate: '2018-01-10' },
  { id: 'E004', name: 'Thomas Fischer', gender: 'male', position: 'Lead Developer', jobFamily: 'Engineering', jobLevel: 'Lead', department: 'IT', manager: null, baseSalary: 88000, allowances: 5000, bonuses: 10000, overtimePay: 2000, totalComp: 105000, marketReference: 102000, startDate: '2016-09-20' },
  { id: 'E005', name: 'Julia Bauer', gender: 'female', position: 'HR Specialist', jobFamily: 'HR', jobLevel: 'Specialist', department: 'HR', manager: 'Daniel Hoffmann', baseSalary: 45000, allowances: 2000, bonuses: 6000, overtimePay: 2000, totalComp: 55000, marketReference: 54000, startDate: '2022-02-28' },
  { id: 'E006', name: 'Michael Wagner', gender: 'male', position: 'Senior Sales', jobFamily: 'Sales', jobLevel: 'Senior', department: 'Sales', manager: 'Lisa Weber', baseSalary: 62000, allowances: 4000, bonuses: 10000, overtimePay: 2000, totalComp: 78000, marketReference: 76000, startDate: '2020-04-15' },
  { id: 'E007', name: 'Sarah Koch', gender: 'female', position: 'Junior Developer', jobFamily: 'Engineering', jobLevel: 'Junior', department: 'IT', manager: 'Anna Schmidt', baseSalary: 40000, allowances: 2000, bonuses: 4000, overtimePay: 2000, totalComp: 48000, marketReference: 46000, startDate: '2023-08-01' },
  { id: 'E008', name: 'Daniel Hoffmann', gender: 'male', position: 'HR Manager', jobFamily: 'HR', jobLevel: 'Manager', department: 'HR', manager: null, baseSalary: 62000, allowances: 3000, bonuses: 8000, overtimePay: 2000, totalComp: 75000, marketReference: 74000, startDate: '2017-11-05' },
  { id: 'E009', name: 'Laura Schulz', gender: 'female', position: 'Developer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', department: 'IT', manager: 'Anna Schmidt', baseSalary: 52000, allowances: 2000, bonuses: 6000, overtimePay: 2000, totalComp: 62000, marketReference: 63000, startDate: '2021-09-12' },
  { id: 'E010', name: 'Markus Becker', gender: 'male', position: 'Junior Sales', jobFamily: 'Sales', jobLevel: 'Junior', department: 'Sales', manager: 'Michael Wagner', baseSalary: 38000, allowances: 2000, bonuses: 3000, overtimePay: 2000, totalComp: 45000, marketReference: 44000, startDate: '2024-01-15' },
];

type Employee = typeof initialEmployees[0];
type SortField = 'id' | 'name' | 'gender' | 'position' | 'jobFamily' | 'jobLevel' | 'manager' | 'baseSalary' | 'totalComp' | 'marketReference';
type SortDirection = 'asc' | 'desc';

export default function EmployeesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { jobFamilies } = useWizard();
  
  const [employees, setEmployees] = useState(initialEmployees);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFamily, setSelectedFamily] = useState<string>(searchParams.get('family') || 'all');
  const [selectedLevel, setSelectedLevel] = useState<string>(searchParams.get('level') || 'all');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  // New employee form state
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    gender: 'male',
    position: '',
    jobFamily: 'Engineering',
    jobLevel: 'Junior',
    department: '',
    manager: '',
    baseSalary: 0,
    allowances: 0,
    bonuses: 0,
    overtimePay: 0,
    marketReference: 0,
  });

  // Available options
  const availableFamilies = [...new Set(employees.map((e) => e.jobFamily))];
  const availableLevels = [...new Set(employees.map((e) => e.jobLevel))];
  const availableManagers = employees.filter((e) => 
    e.jobLevel === 'Lead' || e.jobLevel === 'Manager' || e.jobLevel === 'Senior'
  );

  // Filter employees
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.manager?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
      const matchesFamily = selectedFamily === 'all' || emp.jobFamily === selectedFamily;
      const matchesLevel = selectedLevel === 'all' || emp.jobLevel === selectedLevel;
      const matchesGender = selectedGender === 'all' || emp.gender === selectedGender;
      return matchesSearch && matchesFamily && matchesLevel && matchesGender;
    });
  }, [employees, searchTerm, selectedFamily, selectedLevel, selectedGender]);

  // Sort employees
  const sortedEmployees = useMemo(() => {
    const sorted = [...filteredEmployees];
    sorted.sort((a, b) => {
      let comparison = 0;
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = (aValue || '').localeCompare(bValue || '');
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else {
        comparison = String(aValue || '').localeCompare(String(bValue || ''));
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    return sorted;
  }, [filteredEmployees, sortField, sortDirection]);

  const genderStats = useMemo(() => ({
    male: filteredEmployees.filter(e => e.gender === 'male').length,
    female: filteredEmployees.filter(e => e.gender === 'female').length,
    diverse: filteredEmployees.filter(e => e.gender === 'diverse').length,
  }), [filteredEmployees]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortableHeader = ({ field, children, className }: { field: SortField; children: React.ReactNode; className?: string }) => (
    <TableHead
      className={`cursor-pointer select-none hover:bg-muted/50 transition-colors ${className || ''}`}
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        {sortField === field ? (
          sortDirection === 'asc' ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )
        ) : (
          <ArrowUpDown className="h-4 w-4 opacity-30" />
        )}
      </div>
    </TableHead>
  );

  const getComparisonIndicator = (totalComp: number, marketRef: number) => {
    const diff = ((totalComp - marketRef) / marketRef) * 100;
    if (diff > 5) {
      return { icon: TrendingUp, color: 'text-success', label: `+${diff.toFixed(1)}%` };
    } else if (diff < -5) {
      return { icon: TrendingDown, color: 'text-danger', label: `${diff.toFixed(1)}%` };
    }
    return { icon: Minus, color: 'text-muted-foreground', label: `${diff > 0 ? '+' : ''}${diff.toFixed(1)}%` };
  };

  const handleAddEmployee = () => {
    const totalComp = newEmployee.baseSalary + newEmployee.allowances + newEmployee.bonuses + newEmployee.overtimePay;
    const newId = `E${String(employees.length + 1).padStart(3, '0')}`;
    
    const employeeToAdd: Employee = {
      id: newId,
      name: newEmployee.name.trim(),
      gender: newEmployee.gender,
      position: newEmployee.position.trim(),
      jobFamily: newEmployee.jobFamily,
      jobLevel: newEmployee.jobLevel,
      department: newEmployee.department.trim(),
      manager: newEmployee.manager || null,
      baseSalary: newEmployee.baseSalary,
      allowances: newEmployee.allowances,
      bonuses: newEmployee.bonuses,
      overtimePay: newEmployee.overtimePay,
      totalComp,
      marketReference: newEmployee.marketReference,
      startDate: new Date().toISOString().split('T')[0],
    };

    setEmployees([...employees, employeeToAdd]);
    setIsAddDialogOpen(false);
    setNewEmployee({
      name: '',
      gender: 'male',
      position: '',
      jobFamily: 'Engineering',
      jobLevel: 'Junior',
      department: '',
      manager: '',
      baseSalary: 0,
      allowances: 0,
      bonuses: 0,
      overtimePay: 0,
      marketReference: 0,
    });
    toast.success(`Mitarbeiter ${employeeToAdd.name} wurde hinzugefügt`);
  };

  const formatCurrency = (value: number) => `€${value.toLocaleString('de-DE')}`;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-[1600px] space-y-6">
          {/* Back Button & Title */}
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Mitarbeiter-Übersicht</h1>
              <p className="mt-1 text-muted-foreground">
                {filteredEmployees.length} von {employees.length} Mitarbeiter angezeigt
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-sm">
                <Users className="mr-1 h-3 w-3" />
                {genderStats.male} männlich
              </Badge>
              <Badge variant="outline" className="text-sm">
                <Users className="mr-1 h-3 w-3" />
                {genderStats.female} weiblich
              </Badge>
              <CsvUploadDialog 
                onImport={(imported) => setEmployees([...employees, ...imported])}
                existingEmployeeCount={employees.length}
              />
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Mitarbeiter hinzufügen
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Neuen Mitarbeiter hinzufügen</DialogTitle>
                    <DialogDescription>
                      Geben Sie die Daten des neuen Mitarbeiters ein.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name *</Label>
                        <Input
                          id="name"
                          value={newEmployee.name}
                          onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                          placeholder="Vor- und Nachname"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gender">Geschlecht *</Label>
                        <Select
                          value={newEmployee.gender}
                          onValueChange={(val) => setNewEmployee({ ...newEmployee, gender: val })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Männlich</SelectItem>
                            <SelectItem value="female">Weiblich</SelectItem>
                            <SelectItem value="diverse">Divers</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="position">Position *</Label>
                        <Input
                          id="position"
                          value={newEmployee.position}
                          onChange={(e) => setNewEmployee({ ...newEmployee, position: e.target.value })}
                          placeholder="z.B. Senior Developer"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="department">Abteilung *</Label>
                        <Input
                          id="department"
                          value={newEmployee.department}
                          onChange={(e) => setNewEmployee({ ...newEmployee, department: e.target.value })}
                          placeholder="z.B. IT"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="jobFamily">Job Family *</Label>
                        <Select
                          value={newEmployee.jobFamily}
                          onValueChange={(val) => setNewEmployee({ ...newEmployee, jobFamily: val })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {availableFamilies.map((fam) => (
                              <SelectItem key={fam} value={fam}>{fam}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="jobLevel">Job Level *</Label>
                        <Select
                          value={newEmployee.jobLevel}
                          onValueChange={(val) => setNewEmployee({ ...newEmployee, jobLevel: val })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {availableLevels.map((lvl) => (
                              <SelectItem key={lvl} value={lvl}>{lvl}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="manager">Manager</Label>
                        <Select
                          value={newEmployee.manager || 'none'}
                          onValueChange={(val) => setNewEmployee({ ...newEmployee, manager: val === 'none' ? '' : val })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Optional" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Kein Manager</SelectItem>
                            {availableManagers.map((mgr) => (
                              <SelectItem key={mgr.id} value={mgr.name}>{mgr.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-medium mb-3">Vergütung</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="baseSalary">Grundgehalt (€) *</Label>
                          <Input
                            id="baseSalary"
                            type="number"
                            value={newEmployee.baseSalary || ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, baseSalary: Number(e.target.value) })}
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="allowances">Zulagen (€)</Label>
                          <Input
                            id="allowances"
                            type="number"
                            value={newEmployee.allowances || ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, allowances: Number(e.target.value) })}
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="bonuses">Boni (€)</Label>
                          <Input
                            id="bonuses"
                            type="number"
                            value={newEmployee.bonuses || ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, bonuses: Number(e.target.value) })}
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="overtimePay">Überstunden (€)</Label>
                          <Input
                            id="overtimePay"
                            type="number"
                            value={newEmployee.overtimePay || ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, overtimePay: Number(e.target.value) })}
                            placeholder="0"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="marketReference">Markt-Referenzgehalt (€)</Label>
                      <Input
                        id="marketReference"
                        type="number"
                        value={newEmployee.marketReference || ''}
                        onChange={(e) => setNewEmployee({ ...newEmployee, marketReference: Number(e.target.value) })}
                        placeholder="Zum Vergleich mit dem Gesamtgehalt"
                      />
                    </div>

                    <div className="rounded-lg bg-muted p-3">
                      <p className="text-sm text-muted-foreground">Berechnete Gesamtvergütung:</p>
                      <p className="text-xl font-bold">
                        {formatCurrency(newEmployee.baseSalary + newEmployee.allowances + newEmployee.bonuses + newEmployee.overtimePay)}
                      </p>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Abbrechen
                    </Button>
                    <Button 
                      onClick={handleAddEmployee}
                      disabled={!newEmployee.name || !newEmployee.position || !newEmployee.department || newEmployee.baseSalary <= 0}
                    >
                      Hinzufügen
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Filters */}
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Filter:</span>
                </div>
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Name, ID, Position oder Manager suchen..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedFamily} onValueChange={setSelectedFamily}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Job Family" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Families</SelectItem>
                    {availableFamilies.map((fam) => (
                      <SelectItem key={fam} value={fam}>
                        {fam}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Levels</SelectItem>
                    {availableLevels.map((lvl) => (
                      <SelectItem key={lvl} value={lvl}>
                        {lvl}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedGender} onValueChange={setSelectedGender}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Geschlecht" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle</SelectItem>
                    <SelectItem value="male">Männlich</SelectItem>
                    <SelectItem value="female">Weiblich</SelectItem>
                    <SelectItem value="diverse">Divers</SelectItem>
                  </SelectContent>
                </Select>
                {(selectedFamily !== 'all' || selectedLevel !== 'all' || selectedGender !== 'all' || searchTerm) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedFamily('all');
                      setSelectedLevel('all');
                      setSelectedGender('all');
                      setSearchTerm('');
                    }}
                  >
                    Filter zurücksetzen
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Employee Table */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Mitarbeiterliste</CardTitle>
              <CardDescription>Klicken Sie auf eine Spaltenüberschrift zum Sortieren, auf eine Zeile für Details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <SortableHeader field="id">ID</SortableHeader>
                      <SortableHeader field="name">Name</SortableHeader>
                      <SortableHeader field="gender">Geschl.</SortableHeader>
                      <SortableHeader field="position">Position</SortableHeader>
                      <SortableHeader field="jobFamily">Job Family</SortableHeader>
                      <SortableHeader field="jobLevel">Level</SortableHeader>
                      <SortableHeader field="manager">Manager</SortableHeader>
                      <SortableHeader field="baseSalary" className="text-right">Grundgehalt</SortableHeader>
                      <TableHead className="text-right">Zulagen</TableHead>
                      <TableHead className="text-right">Boni</TableHead>
                      <TableHead className="text-right">Überstd.</TableHead>
                      <SortableHeader field="totalComp" className="text-right">Gesamt</SortableHeader>
                      <SortableHeader field="marketReference" className="text-right">Markt-Ref.</SortableHeader>
                      <TableHead className="text-center">Vgl.</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedEmployees.map((emp, index) => {
                      const comparison = getComparisonIndicator(emp.totalComp, emp.marketReference);
                      const CompIcon = comparison.icon;
                      return (
                        <TableRow
                          key={emp.id}
                          className={`cursor-pointer hover:bg-accent ${
                            index % 2 === 1 ? 'bg-table-row-alt' : ''
                          }`}
                          onClick={() => navigate(`/employees/${emp.id}`)}
                        >
                          <TableCell className="font-mono text-sm">{emp.id}</TableCell>
                          <TableCell className="font-medium">{emp.name}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {emp.gender === 'male' ? 'M' : emp.gender === 'female' ? 'W' : 'D'}
                            </Badge>
                          </TableCell>
                          <TableCell>{emp.position}</TableCell>
                          <TableCell>{emp.jobFamily}</TableCell>
                          <TableCell>{emp.jobLevel}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {emp.manager || '–'}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(emp.baseSalary)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-muted-foreground">
                            {formatCurrency(emp.allowances)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-muted-foreground">
                            {formatCurrency(emp.bonuses)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-muted-foreground">
                            {formatCurrency(emp.overtimePay)}
                          </TableCell>
                          <TableCell className="text-right font-mono font-medium">
                            {formatCurrency(emp.totalComp)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-muted-foreground">
                            {formatCurrency(emp.marketReference)}
                          </TableCell>
                          <TableCell className="text-center">
                            <div className={`flex items-center justify-center gap-1 ${comparison.color}`}>
                              <CompIcon className="h-4 w-4" />
                              <span className="text-xs font-mono">{comparison.label}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              {sortedEmployees.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                  Keine Mitarbeiter gefunden
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
