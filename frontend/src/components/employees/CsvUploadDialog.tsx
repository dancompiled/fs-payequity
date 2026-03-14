import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Download, FileText, CheckCircle, AlertTriangle, X } from 'lucide-react';
import { toast } from 'sonner';

interface Employee {
  id: string;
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
  marketReference: number;
  startDate: string;
}

interface CsvUploadDialogProps {
  onImport: (employees: Employee[]) => void;
  existingEmployeeCount: number;
}

const CSV_TEMPLATE = `ID;Name;Geschlecht;Position;JobFamily;JobLevel;Abteilung;Manager;Grundgehalt;Zulagen;Boni;Überstunden;Marktvergleich;Startdatum
E001;Max Mustermann;männlich;Senior Developer;Engineering;Senior;IT;Thomas Fischer;72000;3000;8000;2000;82000;2020-01-15
E002;Anna Schmidt;weiblich;Developer;Engineering;Mid-Level;IT;Max Mustermann;55000;2000;6000;1500;58000;2021-06-01`;

export function CsvUploadDialog({ onImport, existingEmployeeCount }: CsvUploadDialogProps) {
  const { t } = useTranslation(['employees', 'common']);
  const [isOpen, setIsOpen] = useState(false);
  const [parsedData, setParsedData] = useState<Employee[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'mitarbeiter_vorlage.csv';
    link.click();
    URL.revokeObjectURL(link.href);
    toast.success(t('csvDialog.templateDownloaded'));
  };

  const parseGender = (value: string): string => {
    const normalized = value.toLowerCase().trim();
    if (['männlich', 'male', 'm', 'mann'].includes(normalized)) return 'male';
    if (['weiblich', 'female', 'f', 'frau', 'w'].includes(normalized)) return 'female';
    if (['divers', 'diverse', 'd'].includes(normalized)) return 'diverse';
    return 'diverse';
  };

  const parseCSV = (content: string): { employees: Employee[]; errors: string[] } => {
    const lines = content.trim().split('\n');
    const errors: string[] = [];
    const employees: Employee[] = [];

    if (lines.length < 2) {
      errors.push(t('csvDialog.noDataError'));
      return { employees, errors };
    }

    const headers = lines[0].split(';').map(h => h.trim().toLowerCase());
    
    // Map header names
    const headerMap: Record<string, number> = {};
    headers.forEach((h, i) => {
      if (h.includes('id')) headerMap['id'] = i;
      if (h.includes('name') && !h.includes('family')) headerMap['name'] = i;
      if (h.includes('geschlecht') || h.includes('gender')) headerMap['gender'] = i;
      if (h.includes('position')) headerMap['position'] = i;
      if (h.includes('family') || h.includes('jobfamily')) headerMap['jobFamily'] = i;
      if (h.includes('level') || h.includes('joblevel')) headerMap['jobLevel'] = i;
      if (h.includes('abteilung') || h.includes('department')) headerMap['department'] = i;
      if (h.includes('manager') || h.includes('vorgesetzt')) headerMap['manager'] = i;
      if (h.includes('grundgehalt') || h.includes('base')) headerMap['baseSalary'] = i;
      if (h.includes('zulagen') || h.includes('allowance')) headerMap['allowances'] = i;
      if (h.includes('boni') || h.includes('bonus')) headerMap['bonuses'] = i;
      if (h.includes('überstunden') || h.includes('overtime')) headerMap['overtimePay'] = i;
      if (h.includes('markt') || h.includes('market')) headerMap['marketReference'] = i;
      if (h.includes('start') || h.includes('datum') || h.includes('date')) headerMap['startDate'] = i;
    });

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = line.split(';').map(v => v.trim());
      
      try {
        const baseSalary = Number(values[headerMap['baseSalary']] || 0);
        const allowances = Number(values[headerMap['allowances']] || 0);
        const bonuses = Number(values[headerMap['bonuses']] || 0);
        const overtimePay = Number(values[headerMap['overtimePay']] || 0);

        const employee: Employee = {
          id: values[headerMap['id']] || `E${String(existingEmployeeCount + employees.length + 1).padStart(3, '0')}`,
          name: values[headerMap['name']] || '',
          gender: parseGender(values[headerMap['gender']] || ''),
          position: values[headerMap['position']] || '',
          jobFamily: values[headerMap['jobFamily']] || '',
          jobLevel: values[headerMap['jobLevel']] || '',
          department: values[headerMap['department']] || '',
          manager: values[headerMap['manager']] || null,
          baseSalary,
          allowances,
          bonuses,
          overtimePay,
          totalComp: baseSalary + allowances + bonuses + overtimePay,
          marketReference: Number(values[headerMap['marketReference']] || 0),
          startDate: values[headerMap['startDate']] || new Date().toISOString().split('T')[0],
        };

        if (!employee.name) {
          errors.push(t('csvDialog.nameMissing', { line: i + 1 }));
          continue;
        }

        employees.push(employee);
      } catch (e) {
        errors.push(t('csvDialog.parseError', { line: i + 1 }));
      }
    }

    return { employees, errors };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const { employees, errors } = parseCSV(content);
      setParsedData(employees);
      setErrors(errors);
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleImport = () => {
    if (parsedData.length === 0) {
      toast.error(t('csvDialog.noEmployeesToImport'));
      return;
    }

    onImport(parsedData);
    toast.success(t('csvDialog.importSuccess', { count: parsedData.length }));
    setIsOpen(false);
    setParsedData([]);
    setErrors([]);
    setFileName('');
  };

  const resetDialog = () => {
    setParsedData([]);
    setErrors([]);
    setFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetDialog(); }}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="mr-2 h-4 w-4" />
          CSV Import
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('csvDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('csvDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Template Download */}
          <div className="flex items-center justify-between rounded-lg border border-dashed p-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="font-medium">{t('csvDialog.template')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('csvDialog.templateDesc')}
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="mr-2 h-4 w-4" />
              {t('csvDialog.downloadTemplate')}
            </Button>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <div 
              className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="font-medium">
                {fileName || t('csvDialog.uploadFile')}
              </p>
              <p className="text-sm text-muted-foreground">
                {t('csvDialog.dropHint')}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <p className="font-medium mb-2">{t('csvDialog.errorsFound', { count: errors.length })}</p>
                <ul className="list-disc list-inside text-sm">
                  {errors.slice(0, 5).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                  {errors.length > 5 && <li>{t('csvDialog.andMore', { count: errors.length - 5 })}</li>}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Preview */}
          {parsedData.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-success" />
                  <span className="font-medium">{t('csvDialog.recognized', { count: parsedData.length })}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={resetDialog}>
                  <X className="h-4 w-4 mr-1" />
                  {t('csvDialog.reset')}
                </Button>
              </div>
              
              <div className="rounded-lg border max-h-64 overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>{t('csvDialog.previewName')}</TableHead>
                      <TableHead>{t('genderFilter')}</TableHead>
                      <TableHead>{t('table.position')}</TableHead>
                      <TableHead>{t('table.jobFamily')}</TableHead>
                      <TableHead className="text-right">{t('csvDialog.previewBaseSalary')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedData.slice(0, 10).map((emp) => (
                      <TableRow key={emp.id}>
                        <TableCell className="font-mono text-sm">{emp.id}</TableCell>
                        <TableCell className="font-medium">{emp.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {emp.gender === 'male' ? 'M' : emp.gender === 'female' ? 'W' : 'D'}
                          </Badge>
                        </TableCell>
                        <TableCell>{emp.position}</TableCell>
                        <TableCell>{emp.jobFamily}</TableCell>
                        <TableCell className="text-right font-mono">
                          €{emp.baseSalary.toLocaleString('de-DE')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {parsedData.length > 10 && (
                  <div className="p-2 text-center text-sm text-muted-foreground border-t">
                    {t('csvDialog.andMoreEmployees', { count: parsedData.length - 10 })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button
            onClick={handleImport}
            disabled={parsedData.length === 0}
          >
            <Upload className="mr-2 h-4 w-4" />
            {t('csvDialog.importButton', { count: parsedData.length })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}