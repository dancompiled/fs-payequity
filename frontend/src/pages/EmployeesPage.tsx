import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFormatting } from '@/hooks/useFormatting';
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
import { useEmployees as useEmployeesApi, useCreateEmployee, useImportEmployeesCsv } from '@/hooks/useEmployees';
import { useJobFamilies } from '@/hooks/useJobFamilies';
import { Search, Users, ArrowLeft, ChevronRight, Filter, Plus, ChevronUp, ChevronDown, ArrowUpDown, TrendingUp, TrendingDown, Minus, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';

type SortField = 'id' | 'name' | 'gender' | 'position' | 'jobFamily' | 'jobLevel' | 'manager' | 'baseSalary' | 'totalComp';
type SortDirection = 'asc' | 'desc';

interface MappedEmployee {
  id: string;
  apiId: string;
  name: string;
  gender: string;
  position: string;
  jobFamily: string;
  jobLevel: string;
  department: string;
  manager: string | null;
  baseSalary: number;
  allowances: number;
  bonuses: number;
  overtimePay: number;
  totalComp: number;
  startDate: string;
}

export default function EmployeesPage() {
  const { t } = useTranslation(['employees', 'common']);
  const { formatCurrency } = useFormatting();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { data: apiFamilies } = useJobFamilies();
  const { data: apiEmployees, isLoading } = useEmployeesApi();
  const createMutation = useCreateEmployee();
  const importCsvMutation = useImportEmployeesCsv();

  const jobFamilies = apiFamilies?.map(f => ({ id: f.id, name: f.name, levels: f.job_levels.map(l => ({ id: l.id, name: l.name })) })) || [];

  // Map API employees to display format
  const employees: MappedEmployee[] = useMemo(() => {
    if (!apiEmployees) return [];
    return apiEmployees.map(e => ({
      id: e.employee_code,
      apiId: e.id,
      name: e.employee_code,
      gender: e.gender,
      position: e.position,
      jobFamily: e.job_family || '',
      jobLevel: e.job_level || '',
      department: e.department || '',
      manager: e.manager || null,
      baseSalary: Number(e.base_salary),
      allowances: Number(e.allowances),
      bonuses: Number(e.bonuses),
      overtimePay: Number(e.overtime_pay),
      totalComp: Number(e.total_compensation),
      startDate: e.hire_date || '',
    }));
  }, [apiEmployees]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFamily, setSelectedFamily] = useState<string>(searchParams.get('family') || 'all');
  const [selectedLevel, setSelectedLevel] = useState<string>(searchParams.get('level') || 'all');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  // New employee form state
  const [newEmployee, setNewEmployee] = useState({
    employee_code: '',
    gender: 'male' as const,
    position: '',
    job_family_id: '',
    job_level_id: '',
    department: '',
    manager: '',
    base_salary: 0,
    allowances: 0,
    bonuses: 0,
    overtime_pay: 0,
  });

  // Available options from data
  const availableFamilies = [...new Set(employees.map((e) => e.jobFamily).filter(Boolean))];
  const availableLevels = [...new Set(employees.map((e) => e.jobLevel).filter(Boolean))];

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

  const getComparisonIndicator = (totalComp: number, baseSalary: number) => {
    if (baseSalary === 0) return { icon: Minus, color: 'text-muted-foreground', label: '-' };
    const diff = ((totalComp - baseSalary) / baseSalary) * 100;
    if (diff > 50) {
      return { icon: TrendingUp, color: 'text-success', label: `+${diff.toFixed(0)}%` };
    } else if (diff < 10) {
      return { icon: TrendingDown, color: 'text-danger', label: `+${diff.toFixed(0)}%` };
    }
    return { icon: Minus, color: 'text-muted-foreground', label: `+${diff.toFixed(0)}%` };
  };

  const handleAddEmployee = async () => {
    try {
      await createMutation.mutateAsync({
        employee_code: newEmployee.employee_code,
        gender: newEmployee.gender,
        position: newEmployee.position,
        job_family_id: newEmployee.job_family_id || undefined,
        job_level_id: newEmployee.job_level_id || undefined,
        department: newEmployee.department,
        manager: newEmployee.manager || undefined,
        base_salary: newEmployee.base_salary,
        allowances: newEmployee.allowances,
        bonuses: newEmployee.bonuses,
        overtime_pay: newEmployee.overtime_pay,
      });
      setIsAddDialogOpen(false);
      setNewEmployee({
        employee_code: '',
        gender: 'male',
        position: '',
        job_family_id: '',
        job_level_id: '',
        department: '',
        manager: '',
        base_salary: 0,
        allowances: 0,
        bonuses: 0,
        overtime_pay: 0,
      });
      toast.success(t('addDialog.addSuccess'));
    } catch (err: any) {
      toast.error(err.message || t('addDialog.addError'));
    }
  };

  const handleCsvImport = async (file: File) => {
    try {
      await importCsvMutation.mutateAsync(file);
      toast.success(t('csvImportSuccess'));
    } catch (err: any) {
      toast.error(err.message || t('csvImportError'));
    }
  };

  const selectedFamilyLevels = jobFamilies.find(f => f.id === newEmployee.job_family_id)?.levels || [];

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
              <h1 className="text-3xl font-bold text-foreground">{t('title')}</h1>
              <p className="mt-1 text-muted-foreground">
                {t('shown', { filtered: filteredEmployees.length, total: employees.length })}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-sm">
                <Users className="mr-1 h-3 w-3" />
                {t('maleCount', { count: genderStats.male })}
              </Badge>
              <Badge variant="outline" className="text-sm">
                <Users className="mr-1 h-3 w-3" />
                {t('femaleCount', { count: genderStats.female })}
              </Badge>
              <label className="cursor-pointer">
                <Button variant="outline" asChild>
                  <span>
                    <Upload className="mr-2 h-4 w-4" />
                    CSV Import
                  </span>
                </Button>
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleCsvImport(file);
                    e.target.value = '';
                  }}
                />
              </label>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    {t('addEmployee')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{t('addDialog.title')}</DialogTitle>
                    <DialogDescription>
                      {t('addDialog.description')}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="employee_code">{t('addDialog.employeeCode')}</Label>
                        <Input
                          id="employee_code"
                          value={newEmployee.employee_code}
                          onChange={(e) => setNewEmployee({ ...newEmployee, employee_code: e.target.value })}
                          placeholder="z.B. E001"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gender">{t('addDialog.genderLabel')}</Label>
                        <Select
                          value={newEmployee.gender}
                          onValueChange={(val: 'male' | 'female' | 'diverse') => setNewEmployee({ ...newEmployee, gender: val })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">{t('common:gender.male')}</SelectItem>
                            <SelectItem value="female">{t('common:gender.female')}</SelectItem>
                            <SelectItem value="diverse">{t('common:gender.diverse')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="position">{t('addDialog.position')}</Label>
                        <Input
                          id="position"
                          value={newEmployee.position}
                          onChange={(e) => setNewEmployee({ ...newEmployee, position: e.target.value })}
                          placeholder="z.B. Senior Developer"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="department">{t('addDialog.department')}</Label>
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
                        <Label>{t('addDialog.jobFamily')}</Label>
                        <Select
                          value={newEmployee.job_family_id || 'none'}
                          onValueChange={(val) => setNewEmployee({ ...newEmployee, job_family_id: val === 'none' ? '' : val, job_level_id: '' })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">{t('addDialog.none')}</SelectItem>
                            {jobFamilies.map((fam) => (
                              <SelectItem key={fam.id} value={fam.id}>{fam.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>{t('addDialog.jobLevel')}</Label>
                        <Select
                          value={newEmployee.job_level_id || 'none'}
                          onValueChange={(val) => setNewEmployee({ ...newEmployee, job_level_id: val === 'none' ? '' : val })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">{t('addDialog.noLevel')}</SelectItem>
                            {selectedFamilyLevels.map((lvl) => (
                              <SelectItem key={lvl.id} value={lvl.id}>{lvl.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>{t('addDialog.managerLabel')}</Label>
                        <Input
                          value={newEmployee.manager}
                          onChange={(e) => setNewEmployee({ ...newEmployee, manager: e.target.value })}
                          placeholder="Optional"
                        />
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-medium mb-3">{t('addDialog.compensation')}</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{t('addDialog.baseSalaryLabel')}</Label>
                          <Input
                            type="number"
                            value={newEmployee.base_salary || ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, base_salary: Number(e.target.value) })}
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{t('addDialog.allowancesLabel')}</Label>
                          <Input
                            type="number"
                            value={newEmployee.allowances || ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, allowances: Number(e.target.value) })}
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{t('addDialog.bonusesLabel')}</Label>
                          <Input
                            type="number"
                            value={newEmployee.bonuses || ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, bonuses: Number(e.target.value) })}
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{t('addDialog.overtimeLabel')}</Label>
                          <Input
                            type="number"
                            value={newEmployee.overtime_pay || ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, overtime_pay: Number(e.target.value) })}
                            placeholder="0"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg bg-muted p-3">
                      <p className="text-sm text-muted-foreground">{t('addDialog.calculatedTotal')}</p>
                      <p className="text-xl font-bold">
                        {formatCurrency(newEmployee.base_salary + newEmployee.allowances + newEmployee.bonuses + newEmployee.overtime_pay)}
                      </p>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      {t('common:actions.cancel')}
                    </Button>
                    <Button
                      onClick={handleAddEmployee}
                      disabled={!newEmployee.employee_code || !newEmployee.position || newEmployee.base_salary <= 0 || createMutation.isPending}
                    >
                      {createMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      {t('common:actions.add')}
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
                  <span className="text-sm font-medium">{t('common:filter.label')}</span>
                </div>
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={t('searchPlaceholder')}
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
                    <SelectItem value="all">{t('common:filter.allFamilies')}</SelectItem>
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
                    <SelectItem value="all">{t('common:filter.allLevels')}</SelectItem>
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
                    <SelectItem value="all">{t('common:filter.all')}</SelectItem>
                    <SelectItem value="male">{t('common:gender.male')}</SelectItem>
                    <SelectItem value="female">{t('common:gender.female')}</SelectItem>
                    <SelectItem value="diverse">{t('common:gender.diverse')}</SelectItem>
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
                    {t('common:filter.reset')}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Loading State */}
          {isLoading && (
            <Card className="card-shadow">
              <CardContent className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-3 text-muted-foreground">{t('loadingEmployees')}</span>
              </CardContent>
            </Card>
          )}

          {/* Employee Table */}
          {!isLoading && (
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>{t('employeeList')}</CardTitle>
                <CardDescription>{t('listDescription')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <SortableHeader field="id">ID</SortableHeader>
                        <SortableHeader field="gender">{t('table.gender')}</SortableHeader>
                        <SortableHeader field="position">Position</SortableHeader>
                        <SortableHeader field="jobFamily">Job Family</SortableHeader>
                        <SortableHeader field="jobLevel">Level</SortableHeader>
                        <SortableHeader field="manager">Manager</SortableHeader>
                        <SortableHeader field="baseSalary" className="text-right">{t('table.baseSalary')}</SortableHeader>
                        <TableHead className="text-right">{t('table.allowances')}</TableHead>
                        <TableHead className="text-right">{t('table.bonuses')}</TableHead>
                        <TableHead className="text-right">{t('table.overtime')}</TableHead>
                        <SortableHeader field="totalComp" className="text-right">{t('table.total')}</SortableHeader>
                        <TableHead className="text-center">{t('table.comparison')}</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedEmployees.map((emp, index) => {
                        const comparison = getComparisonIndicator(emp.totalComp, emp.baseSalary);
                        const CompIcon = comparison.icon;
                        return (
                          <TableRow
                            key={emp.apiId}
                            className={`cursor-pointer hover:bg-accent ${
                              index % 2 === 1 ? 'bg-table-row-alt' : ''
                            }`}
                            onClick={() => navigate(`/employees/${emp.apiId}`)}
                          >
                            <TableCell className="font-mono text-sm">{emp.id}</TableCell>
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
                {sortedEmployees.length === 0 && !isLoading && (
                  <div className="py-12 text-center text-muted-foreground">
                    {t('noEmployees')}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
