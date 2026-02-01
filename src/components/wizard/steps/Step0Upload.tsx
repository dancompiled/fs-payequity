import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/ui/status-badge';
import { useWizard } from '@/contexts/WizardContext';
import { 
  Upload, Download, CheckCircle, AlertCircle, FileText, XCircle, 
  AlertTriangle, Check, Info, Users, Building2 
} from 'lucide-react';
import { Employee, RowValidation, FieldValidation } from '@/types/payequity';

// Extended mock employees with new fields
const mockEmployees: Employee[] = [
  { id: 'EMP001', gender: 'female', position: 'Software Engineer', organizationUnit: 'IT/Development', manager: 'Thomas Fischer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', baseSalary: 65000, allowances: 2400, bonuses: 5000, overtimePay: 1200, totalComp: 73600 },
  { id: 'EMP002', gender: 'male', position: 'Software Engineer', organizationUnit: 'IT/Development', manager: 'Thomas Fischer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', baseSalary: 68000, allowances: 2400, bonuses: 6000, overtimePay: 1800, totalComp: 78200 },
  { id: 'EMP003', gender: 'female', position: 'Senior Developer', organizationUnit: 'IT/Development', manager: 'Thomas Fischer', jobFamily: 'Engineering', jobLevel: 'Senior', baseSalary: 85000, allowances: 3600, bonuses: 10000, overtimePay: 0, totalComp: 98600 },
  { id: 'EMP004', gender: 'male', position: 'Sales Rep', organizationUnit: 'Sales/DACH', manager: 'Maria Weber', baseSalary: 45000, allowances: 1200, bonuses: 8000, overtimePay: 0, totalComp: 54200 },
  { id: 'EMP005', gender: 'diverse', position: 'HR Specialist', organizationUnit: 'HR/Operations', manager: 'Klaus Bauer', jobFamily: 'HR', jobLevel: 'Specialist', baseSalary: 52000, allowances: 1800, bonuses: 3000, overtimePay: 600, totalComp: 57400 },
  { id: 'EMP006', gender: 'male', position: 'Senior Developer', organizationUnit: 'IT/Development', manager: 'Thomas Fischer', jobFamily: 'Engineering', jobLevel: 'Senior', baseSalary: 92000, allowances: 3600, bonuses: 12000, overtimePay: 2400, totalComp: 110000 },
  { id: 'EMP007', gender: 'female', position: 'Marketing Manager', organizationUnit: 'Marketing', manager: 'Anna Schulz', baseSalary: 72000, allowances: 2000, bonuses: 8000, overtimePay: 0, totalComp: 82000 },
];

// Define required and optional fields
interface FieldDefinition {
  key: string;
  label: string;
  required: boolean;
  type: 'text' | 'number' | 'enum';
  enumValues?: string[];
}

const fieldDefinitions: FieldDefinition[] = [
  { key: 'EmployeeID', label: 'Mitarbeiter-ID', required: true, type: 'text' },
  { key: 'Gender', label: 'Geschlecht', required: true, type: 'enum', enumValues: ['male', 'female', 'diverse', 'm', 'f', 'd', 'männlich', 'weiblich', 'divers'] },
  { key: 'Position', label: 'Position/Titel', required: true, type: 'text' },
  { key: 'OrganizationUnit', label: 'Organisationseinheit', required: true, type: 'text' },
  { key: 'Manager', label: 'Vorgesetzter', required: true, type: 'text' },
  { key: 'BaseSalary', label: 'Grundgehalt', required: true, type: 'number' },
  { key: 'Allowances', label: 'Zulagen', required: false, type: 'number' },
  { key: 'Bonuses', label: 'Boni', required: false, type: 'number' },
  { key: 'OvertimePay', label: 'Überstunden', required: false, type: 'number' },
  { key: 'JobFamily', label: 'Job Family', required: false, type: 'text' },
  { key: 'JobLevel', label: 'Job Level', required: false, type: 'text' },
];

const csvColumns = fieldDefinitions.map(f => f.key);

// CSV Template content
const generateCsvTemplate = (): string => {
  const headers = fieldDefinitions.map(f => f.key).join(';');
  const exampleRow1 = 'EMP001;female;Software Engineer;IT/Development;Thomas Fischer;65000;2400;5000;1200;Engineering;Mid-Level';
  const exampleRow2 = 'EMP002;male;Sales Manager;Sales/DACH;Maria Weber;72000;1800;8000;0;;';
  return `${headers}\n${exampleRow1}\n${exampleRow2}`;
};

export default function Step0Upload() {
  const { employees, setEmployees } = useWizard();
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [validationResults, setValidationResults] = useState<RowValidation[]>([]);
  const [columnMappings, setColumnMappings] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'upload' | 'validation'>('upload');

  const handleDownloadTemplate = () => {
    const content = generateCsvTemplate();
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Mitarbeiterdaten_Vorlage.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const validateData = (data: Employee[]): RowValidation[] => {
    return data.map((emp, index) => {
      const fields: FieldValidation[] = [];
      
      // Validate EmployeeID
      if (!emp.id || emp.id.trim() === '') {
        fields.push({ field: 'EmployeeID', status: 'error', message: 'ID ist erforderlich' });
      } else {
        fields.push({ field: 'EmployeeID', status: 'valid' });
      }

      // Validate Gender
      const validGenders = ['male', 'female', 'diverse'];
      if (!emp.gender || !validGenders.includes(emp.gender)) {
        fields.push({ field: 'Gender', status: 'error', message: 'Ungültiges Geschlecht' });
      } else {
        fields.push({ field: 'Gender', status: 'valid' });
      }

      // Validate Position
      if (!emp.position || emp.position.trim() === '') {
        fields.push({ field: 'Position', status: 'error', message: 'Position ist erforderlich' });
      } else {
        fields.push({ field: 'Position', status: 'valid' });
      }

      // Validate OrganizationUnit
      if (!emp.organizationUnit || emp.organizationUnit.trim() === '') {
        fields.push({ field: 'OrganizationUnit', status: 'error', message: 'Organisationseinheit ist erforderlich' });
      } else {
        fields.push({ field: 'OrganizationUnit', status: 'valid' });
      }

      // Validate Manager
      if (!emp.manager || emp.manager.trim() === '') {
        fields.push({ field: 'Manager', status: 'error', message: 'Vorgesetzter ist erforderlich' });
      } else {
        fields.push({ field: 'Manager', status: 'valid' });
      }

      // Validate BaseSalary
      if (!emp.baseSalary || emp.baseSalary <= 0) {
        fields.push({ field: 'BaseSalary', status: 'error', message: 'Grundgehalt muss > 0 sein' });
      } else if (emp.baseSalary < 20000) {
        fields.push({ field: 'BaseSalary', status: 'warning', message: 'Gehalt scheint niedrig' });
      } else {
        fields.push({ field: 'BaseSalary', status: 'valid' });
      }

      // Validate optional fields with warnings
      if (!emp.jobFamily) {
        fields.push({ field: 'JobFamily', status: 'warning', message: 'Keine Job Family zugewiesen' });
      } else {
        fields.push({ field: 'JobFamily', status: 'valid' });
      }

      if (!emp.jobLevel) {
        fields.push({ field: 'JobLevel', status: 'warning', message: 'Kein Job Level zugewiesen' });
      } else {
        fields.push({ field: 'JobLevel', status: 'valid' });
      }

      const hasError = fields.some(f => f.status === 'error');
      const hasWarning = fields.some(f => f.status === 'warning');

      return {
        rowIndex: index,
        employeeId: emp.id,
        fields,
        overallStatus: hasError ? 'error' : hasWarning ? 'warning' : 'valid'
      };
    });
  };

  const handleFileUpload = useCallback(() => {
    setUploadStatus('uploading');
    setTimeout(() => {
      setEmployees(mockEmployees);
      const results = validateData(mockEmployees);
      setValidationResults(results);
      setUploadStatus('success');
      setActiveTab('validation');
    }, 1500);
  }, [setEmployees]);

  const handleValidate = () => {
    const results = validateData(employees);
    setValidationResults(results);
    setActiveTab('validation');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
  };

  const getValidationSummary = () => {
    const valid = validationResults.filter(r => r.overallStatus === 'valid').length;
    const warnings = validationResults.filter(r => r.overallStatus === 'warning').length;
    const errors = validationResults.filter(r => r.overallStatus === 'error').length;
    return { valid, warnings, errors, total: validationResults.length };
  };

  const summary = getValidationSummary();
  const overallStatus = summary.errors > 0 ? 'red' : summary.warnings > 0 ? 'yellow' : 'green';

  const StatusIcon = ({ status }: { status: 'valid' | 'warning' | 'error' }) => {
    switch (status) {
      case 'valid': return <Check className="h-4 w-4 text-success" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-warning" />;
      case 'error': return <XCircle className="h-4 w-4 text-danger" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          Schritt 0: Mitarbeiter- & Gehaltsdaten hochladen
        </h2>
        <p className="mt-1 text-muted-foreground">
          Pflichtfelder mit * markiert. Laden Sie Ihre Daten hoch und prüfen Sie die Validierung.
        </p>
      </div>

      {/* CSV Template Download */}
      <Card className="card-shadow border-primary/20 bg-primary/5">
        <CardContent className="py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">CSV-Vorlage herunterladen</p>
                <p className="text-sm text-muted-foreground">
                  Nutzen Sie unsere Vorlage mit allen erforderlichen Feldern
                </p>
              </div>
            </div>
            <Button onClick={handleDownloadTemplate} variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Vorlage herunterladen
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Field Requirements Info */}
      <Card className="card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="h-4 w-4" />
            Erforderliche und optionale Felder
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Badge variant="secondary" className="bg-danger/10 text-danger">Pflicht</Badge>
                Erforderliche Felder
              </p>
              <ul className="space-y-1">
                {fieldDefinitions.filter(f => f.required).map(field => (
                  <li key={field.key} className="text-sm text-muted-foreground flex items-center gap-2">
                    <Check className="h-3 w-3 text-success" />
                    {field.label}
                    {field.key === 'OrganizationUnit' && <Badge variant="outline" className="text-xs ml-1"><Building2 className="h-3 w-3 mr-1" />Neu</Badge>}
                    {field.key === 'Manager' && <Badge variant="outline" className="text-xs ml-1"><Users className="h-3 w-3 mr-1" />Neu</Badge>}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Badge variant="outline">Optional</Badge>
                Optionale Felder
              </p>
              <ul className="space-y-1">
                {fieldDefinitions.filter(f => !f.required).map(field => (
                  <li key={field.key} className="text-sm text-muted-foreground flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full border border-muted-foreground/30" />
                    {field.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'upload' | 'validation')}>
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="upload" className="gap-2">
            <Upload className="h-4 w-4" />
            Daten hochladen
          </TabsTrigger>
          <TabsTrigger value="validation" className="gap-2" disabled={employees.length === 0}>
            <CheckCircle className="h-4 w-4" />
            Validierung
            {validationResults.length > 0 && (
              <Badge variant={overallStatus === 'green' ? 'secondary' : overallStatus === 'yellow' ? 'outline' : 'destructive'} className="ml-1">
                {summary.errors > 0 ? summary.errors : summary.warnings > 0 ? summary.warnings : '✓'}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Left Column - Upload & Mapping */}
            <div className="space-y-6">
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-primary" />
                    Datei hochladen
                  </CardTitle>
                  <CardDescription>
                    Laden Sie Ihre CSV-Datei mit Mitarbeiterdaten hoch
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-8 transition-colors hover:border-primary/50 hover:bg-muted/50 cursor-pointer"
                    onClick={handleFileUpload}
                  >
                    <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-sm font-medium text-foreground">
                      Klicken Sie hier oder ziehen Sie eine Datei
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      CSV, XLS oder XLSX (max. 10MB)
                    </p>
                  </div>

                  {uploadStatus === 'uploading' && (
                    <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      Datei wird hochgeladen...
                    </div>
                  )}

                  {uploadStatus === 'success' && (
                    <div className="mt-4 flex items-center gap-2 text-sm text-success">
                      <CheckCircle className="h-4 w-4" />
                      Datei erfolgreich hochgeladen - {employees.length} Mitarbeiter gefunden
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>Spalten-Mapping</CardTitle>
                  <CardDescription>
                    Ordnen Sie Ihre CSV-Spalten den Systemfeldern zu
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {fieldDefinitions.map((field) => (
                    <div key={field.key} className="flex items-center gap-4">
                      <span className={`w-40 text-sm font-medium text-foreground flex items-center gap-1 ${field.required ? '' : 'text-muted-foreground'}`}>
                        {field.label}
                        {field.required && <span className="text-danger">*</span>}
                      </span>
                      <Select
                        value={columnMappings[field.key] || field.key}
                        onValueChange={(value) =>
                          setColumnMappings((prev) => ({ ...prev, [field.key]: value }))
                        }
                      >
                        <SelectTrigger className="flex-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {csvColumns.map((col) => (
                            <SelectItem key={col} value={col}>
                              {col}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}

                  <div className="flex items-center gap-4 pt-4">
                    <Button onClick={handleValidate} disabled={employees.length === 0}>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Daten validieren
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Data Preview */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Datenvorschau</CardTitle>
                <CardDescription>
                  {employees.length > 0
                    ? `${employees.length} Mitarbeiter gefunden`
                    : 'Laden Sie eine Datei hoch, um die Vorschau zu sehen'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {employees.length > 0 ? (
                  <div className="overflow-auto max-h-[500px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="sticky top-0 bg-card">ID</TableHead>
                          <TableHead className="sticky top-0 bg-card">Geschl.</TableHead>
                          <TableHead className="sticky top-0 bg-card">Position</TableHead>
                          <TableHead className="sticky top-0 bg-card">Org.-Einheit</TableHead>
                          <TableHead className="sticky top-0 bg-card">Manager</TableHead>
                          <TableHead className="sticky top-0 bg-card text-right">Gesamt</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {employees.map((emp, index) => (
                          <TableRow
                            key={emp.id}
                            className={index % 2 === 1 ? 'bg-table-row-alt' : ''}
                          >
                            <TableCell className="font-mono text-sm">{emp.id}</TableCell>
                            <TableCell className="capitalize">{emp.gender === 'female' ? 'W' : emp.gender === 'male' ? 'M' : 'D'}</TableCell>
                            <TableCell className="max-w-[120px] truncate">{emp.position}</TableCell>
                            <TableCell className="max-w-[120px] truncate">{emp.organizationUnit || '-'}</TableCell>
                            <TableCell className="max-w-[100px] truncate">{emp.manager || '-'}</TableCell>
                            <TableCell className="text-right font-medium">
                              {formatCurrency(emp.totalComp)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex h-48 items-center justify-center text-muted-foreground">
                    Keine Daten verfügbar
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="validation" className="space-y-6 mt-6">
          {/* Validation Summary */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="card-shadow">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-muted p-2">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{summary.total}</p>
                    <p className="text-xs text-muted-foreground">Datensätze</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow border-success/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-success/10 p-2">
                    <CheckCircle className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-success">{summary.valid}</p>
                    <p className="text-xs text-muted-foreground">Valide</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow border-warning/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-warning/10 p-2">
                    <AlertTriangle className="h-5 w-5 text-warning" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-warning">{summary.warnings}</p>
                    <p className="text-xs text-muted-foreground">Warnungen</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow border-danger/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-danger/10 p-2">
                    <XCircle className="h-5 w-5 text-danger" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-danger">{summary.errors}</p>
                    <p className="text-xs text-muted-foreground">Fehler</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Overall Status */}
          <Card className={`card-shadow ${
            overallStatus === 'green' ? 'border-success/30 bg-success/5' : 
            overallStatus === 'yellow' ? 'border-warning/30 bg-warning/5' : 
            'border-danger/30 bg-danger/5'
          }`}>
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                {overallStatus === 'green' ? (
                  <CheckCircle className="h-6 w-6 text-success" />
                ) : overallStatus === 'yellow' ? (
                  <AlertTriangle className="h-6 w-6 text-warning" />
                ) : (
                  <XCircle className="h-6 w-6 text-danger" />
                )}
                <div>
                  <p className="font-medium">
                    {overallStatus === 'green' 
                      ? 'Alle Daten sind valide' 
                      : overallStatus === 'yellow' 
                      ? 'Daten enthalten Warnungen - können fortgesetzt werden'
                      : 'Daten enthalten Fehler - bitte korrigieren'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {overallStatus === 'green' 
                      ? 'Sie können mit dem nächsten Schritt fortfahren.'
                      : overallStatus === 'yellow'
                      ? 'Optionale Felder fehlen teilweise. Sie können trotzdem fortfahren.'
                      : 'Bitte korrigieren Sie die Fehler vor dem Fortfahren.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Validation Results */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Detaillierte Validierungsergebnisse</CardTitle>
              <CardDescription>
                Übersicht aller geprüften Datensätze mit Feld-Status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-auto max-h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky top-0 bg-card w-12">Status</TableHead>
                      <TableHead className="sticky top-0 bg-card">Mitarbeiter-ID</TableHead>
                      <TableHead className="sticky top-0 bg-card">Geschlecht</TableHead>
                      <TableHead className="sticky top-0 bg-card">Position</TableHead>
                      <TableHead className="sticky top-0 bg-card">Org.-Einheit</TableHead>
                      <TableHead className="sticky top-0 bg-card">Manager</TableHead>
                      <TableHead className="sticky top-0 bg-card">Gehalt</TableHead>
                      <TableHead className="sticky top-0 bg-card">Job Family</TableHead>
                      <TableHead className="sticky top-0 bg-card">Level</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {validationResults.map((result) => {
                      const emp = employees[result.rowIndex];
                      const getFieldStatus = (fieldKey: string) => 
                        result.fields.find(f => f.field === fieldKey);
                      
                      return (
                        <TableRow 
                          key={result.employeeId}
                          className={
                            result.overallStatus === 'error' ? 'bg-danger/5' :
                            result.overallStatus === 'warning' ? 'bg-warning/5' : ''
                          }
                        >
                          <TableCell>
                            <StatusIcon status={result.overallStatus} />
                          </TableCell>
                          <TooltipProvider>
                            {['EmployeeID', 'Gender', 'Position', 'OrganizationUnit', 'Manager', 'BaseSalary', 'JobFamily', 'JobLevel'].map((fieldKey) => {
                              const fieldStatus = getFieldStatus(fieldKey);
                              const value = fieldKey === 'EmployeeID' ? emp.id :
                                           fieldKey === 'Gender' ? emp.gender :
                                           fieldKey === 'Position' ? emp.position :
                                           fieldKey === 'OrganizationUnit' ? (emp.organizationUnit || '-') :
                                           fieldKey === 'Manager' ? (emp.manager || '-') :
                                           fieldKey === 'BaseSalary' ? formatCurrency(emp.baseSalary) :
                                           fieldKey === 'JobFamily' ? (emp.jobFamily || '-') :
                                           (emp.jobLevel || '-');
                              
                              return (
                                <Tooltip key={fieldKey}>
                                  <TooltipTrigger asChild>
                                    <TableCell className={`
                                      ${fieldStatus?.status === 'error' ? 'text-danger font-medium' : ''}
                                      ${fieldStatus?.status === 'warning' ? 'text-warning' : ''}
                                      max-w-[100px] truncate
                                    `}>
                                      <div className="flex items-center gap-1">
                                        {fieldStatus?.status !== 'valid' && (
                                          <StatusIcon status={fieldStatus?.status || 'valid'} />
                                        )}
                                        <span className="truncate">{value}</span>
                                      </div>
                                    </TableCell>
                                  </TooltipTrigger>
                                  {fieldStatus?.message && (
                                    <TooltipContent>
                                      <p>{fieldStatus.message}</p>
                                    </TooltipContent>
                                  )}
                                </Tooltip>
                              );
                            })}
                          </TooltipProvider>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
