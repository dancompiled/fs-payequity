import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/ui/status-badge';
import { useWizard } from '@/contexts/WizardContext';
import { Upload, Download, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { Employee } from '@/types/payequity';

const mockEmployees: Employee[] = [
  { id: 'EMP001', gender: 'female', position: 'Software Engineer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', baseSalary: 65000, allowances: 2400, bonuses: 5000, overtimePay: 1200, totalComp: 73600 },
  { id: 'EMP002', gender: 'male', position: 'Software Engineer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', baseSalary: 68000, allowances: 2400, bonuses: 6000, overtimePay: 1800, totalComp: 78200 },
  { id: 'EMP003', gender: 'female', position: 'Senior Developer', jobFamily: 'Engineering', jobLevel: 'Senior', baseSalary: 85000, allowances: 3600, bonuses: 10000, overtimePay: 0, totalComp: 98600 },
  { id: 'EMP004', gender: 'male', position: 'Sales Rep', jobFamily: 'Sales', jobLevel: 'Junior', baseSalary: 45000, allowances: 1200, bonuses: 8000, overtimePay: 0, totalComp: 54200 },
  { id: 'EMP005', gender: 'diverse', position: 'HR Specialist', jobFamily: 'HR', jobLevel: 'Specialist', baseSalary: 52000, allowances: 1800, bonuses: 3000, overtimePay: 600, totalComp: 57400 },
  { id: 'EMP006', gender: 'male', position: 'Senior Developer', jobFamily: 'Engineering', jobLevel: 'Senior', baseSalary: 92000, allowances: 3600, bonuses: 12000, overtimePay: 2400, totalComp: 110000 },
];

const csvColumns = ['EmployeeID', 'Gender', 'Position', 'JobFamily', 'JobLevel', 'BaseSalary', 'Allowances', 'Bonuses', 'OvertimePay'];

export default function Step0Upload() {
  const { employees, setEmployees } = useWizard();
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [validationStatus, setValidationStatus] = useState<'green' | 'yellow' | 'red' | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [columnMappings, setColumnMappings] = useState<Record<string, string>>({});

  const handleFileUpload = useCallback(() => {
    setUploadStatus('uploading');
    // Simulate file upload
    setTimeout(() => {
      setEmployees(mockEmployees);
      setUploadStatus('success');
      setValidationStatus('green');
    }, 1500);
  }, [setEmployees]);

  const handleValidate = () => {
    // Simulate validation
    setValidationStatus('green');
    setErrors([]);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          Schritt 0: Mitarbeiter- & Gehaltsdaten hochladen
        </h2>
        <p className="mt-1 text-muted-foreground">
          Pflichtfelder mit * markiert.{' '}
          <button className="text-primary hover:underline inline-flex items-center gap-1">
            <Download className="h-4 w-4" />
            Vorlage CSV herunterladen
          </button>
        </p>
      </div>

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
                  Datei erfolgreich hochgeladen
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
            <CardContent className="space-y-4">
              {csvColumns.map((column) => (
                <div key={column} className="flex items-center gap-4">
                  <span className="w-32 text-sm font-medium text-foreground">
                    {column} *
                  </span>
                  <Select
                    value={columnMappings[column] || column}
                    onValueChange={(value) =>
                      setColumnMappings((prev) => ({ ...prev, [column]: value }))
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
                <Button onClick={handleValidate} variant="outline">
                  Validieren
                </Button>
                {validationStatus && (
                  <StatusBadge
                    status={validationStatus}
                    label={
                      validationStatus === 'green'
                        ? 'Alle Daten valide'
                        : validationStatus === 'yellow'
                        ? 'Warnungen vorhanden'
                        : 'Fehler gefunden'
                    }
                  />
                )}
              </div>

              {errors.length > 0 && (
                <div className="mt-4 rounded-lg bg-danger/10 p-4">
                  <h4 className="flex items-center gap-2 font-medium text-danger">
                    <AlertCircle className="h-4 w-4" />
                    Fehler
                  </h4>
                  <ul className="mt-2 space-y-1 text-sm text-danger">
                    {errors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}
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
                      <TableHead className="sticky top-0 bg-card">Geschlecht</TableHead>
                      <TableHead className="sticky top-0 bg-card">Position</TableHead>
                      <TableHead className="sticky top-0 bg-card">Job Family</TableHead>
                      <TableHead className="sticky top-0 bg-card">Level</TableHead>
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
                        <TableCell className="capitalize">{emp.gender}</TableCell>
                        <TableCell>{emp.position}</TableCell>
                        <TableCell>{emp.jobFamily}</TableCell>
                        <TableCell>{emp.jobLevel}</TableCell>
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
    </div>
  );
}
