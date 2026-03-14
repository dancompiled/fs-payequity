import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { StatusBadge } from '@/components/ui/status-badge';
import { useWizard } from '@/contexts/WizardContext';
import { useFormatting } from '@/hooks/useFormatting';
import {
  Upload, Download, CheckCircle, AlertCircle, FileText, XCircle,
  AlertTriangle, Check, Info, Users, Building2, ArrowRight
} from 'lucide-react';
import { Employee, RowValidation, FieldValidation } from '@/types/payequity';


// Define required and optional fields
interface FieldDefinition {
  key: string;
  labelKey: string;
  required: boolean;
  type: 'text' | 'number' | 'enum';
  enumValues?: string[];
}

const fieldDefinitions: FieldDefinition[] = [
  { key: 'EmployeeID', labelKey: 'step0.fields.employeeId', required: true, type: 'text' },
  { key: 'Gender', labelKey: 'step0.fields.gender', required: true, type: 'enum', enumValues: ['male', 'female', 'diverse', 'm', 'f', 'd', 'männlich', 'weiblich', 'divers'] },
  { key: 'Position', labelKey: 'step0.fields.position', required: true, type: 'text' },
  { key: 'OrganizationUnit', labelKey: 'step0.fields.orgUnit', required: true, type: 'text' },
  { key: 'Manager', labelKey: 'step0.fields.manager', required: true, type: 'text' },
  { key: 'BaseSalary', labelKey: 'step0.fields.baseSalary', required: true, type: 'number' },
  { key: 'Allowances', labelKey: 'step0.fields.allowances', required: false, type: 'number' },
  { key: 'Bonuses', labelKey: 'step0.fields.bonuses', required: false, type: 'number' },
  { key: 'OvertimePay', labelKey: 'step0.fields.overtime', required: false, type: 'number' },
  { key: 'JobFamily', labelKey: 'step0.fields.jobFamily', required: false, type: 'text' },
  { key: 'JobLevel', labelKey: 'step0.fields.jobLevel', required: false, type: 'text' },
];

// CSV Template content
const generateCsvTemplate = (): string => {
  const headers = fieldDefinitions.map(f => f.key).join(';');
  const exampleRow1 = 'EMP001;female;Software Engineer;IT/Development;Thomas Fischer;65000;2400;5000;1200;Engineering;Mid-Level';
  const exampleRow2 = 'EMP002;male;Sales Manager;Sales/DACH;Maria Weber;72000;1800;8000;0;;';
  return `${headers}\n${exampleRow1}\n${exampleRow2}`;
};

export default function Step0Upload() {
  const { t } = useTranslation('wizard');
  const { formatCurrency } = useFormatting();
  const { employees, setEmployees } = useWizard();
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [validationResults, setValidationResults] = useState<RowValidation[]>([]);
  const [showValidation, setShowValidation] = useState(false);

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
        fields.push({ field: 'EmployeeID', status: 'error', message: t('step0.validation.idRequired') });
      } else {
        fields.push({ field: 'EmployeeID', status: 'valid' });
      }

      // Validate Gender
      const validGenders = ['male', 'female', 'diverse'];
      if (!emp.gender || !validGenders.includes(emp.gender)) {
        fields.push({ field: 'Gender', status: 'error', message: t('step0.validation.invalidGender') });
      } else {
        fields.push({ field: 'Gender', status: 'valid' });
      }

      // Validate Position
      if (!emp.position || emp.position.trim() === '') {
        fields.push({ field: 'Position', status: 'error', message: t('step0.validation.positionRequired') });
      } else {
        fields.push({ field: 'Position', status: 'valid' });
      }

      // Validate OrganizationUnit
      if (!emp.organizationUnit || emp.organizationUnit.trim() === '') {
        fields.push({ field: 'OrganizationUnit', status: 'error', message: t('step0.validation.orgUnitRequired') });
      } else {
        fields.push({ field: 'OrganizationUnit', status: 'valid' });
      }

      // Validate Manager
      if (!emp.manager || emp.manager.trim() === '') {
        fields.push({ field: 'Manager', status: 'error', message: t('step0.validation.managerRequired') });
      } else {
        fields.push({ field: 'Manager', status: 'valid' });
      }

      // Validate BaseSalary
      if (!emp.baseSalary || emp.baseSalary <= 0) {
        fields.push({ field: 'BaseSalary', status: 'error', message: t('step0.validation.salaryPositive') });
      } else if (emp.baseSalary < 20000) {
        fields.push({ field: 'BaseSalary', status: 'warning', message: t('step0.validation.salaryLow') });
      } else {
        fields.push({ field: 'BaseSalary', status: 'valid' });
      }

      // Validate optional fields with warnings
      if (!emp.jobFamily) {
        fields.push({ field: 'JobFamily', status: 'warning', message: t('step0.validation.noJobFamily') });
      } else {
        fields.push({ field: 'JobFamily', status: 'valid' });
      }

      if (!emp.jobLevel) {
        fields.push({ field: 'JobLevel', status: 'warning', message: t('step0.validation.noJobLevel') });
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

  const parseCSV = (content: string): Employee[] => {
    const lines = content.trim().split('\n');
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(';').map(h => h.trim());
    const employees: Employee[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(';').map(v => v.trim());
      if (values.length < 6) continue;
      
      const getValue = (key: string) => {
        const idx = headers.findIndex(h => h.toLowerCase() === key.toLowerCase());
        return idx >= 0 ? values[idx] : '';
      };
      
      const genderRaw = getValue('Gender').toLowerCase();
      let gender: 'male' | 'female' | 'diverse' = 'diverse';
      if (['male', 'm', 'männlich'].includes(genderRaw)) gender = 'male';
      else if (['female', 'f', 'weiblich'].includes(genderRaw)) gender = 'female';
      else if (['diverse', 'd', 'divers'].includes(genderRaw)) gender = 'diverse';
      
      const baseSalary = parseFloat(getValue('BaseSalary')) || 0;
      const allowances = parseFloat(getValue('Allowances')) || 0;
      const bonuses = parseFloat(getValue('Bonuses')) || 0;
      const overtimePay = parseFloat(getValue('OvertimePay')) || 0;
      
      employees.push({
        id: getValue('EmployeeID') || `EMP${i}`,
        gender,
        position: getValue('Position'),
        organizationUnit: getValue('OrganizationUnit'),
        manager: getValue('Manager'),
        baseSalary,
        allowances,
        bonuses,
        overtimePay,
        totalComp: baseSalary + allowances + bonuses + overtimePay,
        jobFamily: getValue('JobFamily') || undefined,
        jobLevel: getValue('JobLevel') || undefined,
      });
    }
    
    return employees;
  };

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setUploadStatus('uploading');
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsedEmployees = parseCSV(content);
        
        if (parsedEmployees.length > 0) {
          setEmployees(parsedEmployees);
          setUploadStatus('success');
        } else {
          setUploadStatus('error');
        }
      } catch (err) {
        console.error('CSV parse error:', err);
        setUploadStatus('error');
      }
    };
    reader.onerror = () => setUploadStatus('error');
    reader.readAsText(file);
  }, [setEmployees]);

  const handleValidate = () => {
    const results = validateData(employees);
    setValidationResults(results);
    setShowValidation(true);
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

  // Render validation view
  if (showValidation) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">
              {t('step0.validation.title')}
            </h2>
            <p className="mt-1 text-muted-foreground">
              {t('step0.validation.subtitle')}
            </p>
          </div>
          <Button variant="outline" onClick={() => setShowValidation(false)}>
            {t('step0.validation.backToUpload')}
          </Button>
        </div>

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
                  <p className="text-xs text-muted-foreground">{t('step0.validation.records')}</p>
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
                  <p className="text-xs text-muted-foreground">{t('step0.validation.valid')}</p>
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
                  <p className="text-xs text-muted-foreground">{t('step0.validation.warnings')}</p>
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
                  <p className="text-xs text-muted-foreground">{t('step0.validation.errors')}</p>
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
                    ? t('step0.validation.allValid')
                    : overallStatus === 'yellow'
                    ? t('step0.validation.hasWarnings')
                    : t('step0.validation.hasErrors')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {overallStatus === 'green'
                    ? t('step0.validation.allValidDesc')
                    : overallStatus === 'yellow'
                    ? t('step0.validation.hasWarningsDesc')
                    : t('step0.validation.hasErrorsDesc')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Validation Results */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle>{t('step0.validation.detailedResults')}</CardTitle>
            <CardDescription>
              {t('step0.validation.detailedResultsDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto max-h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky top-0 bg-card w-12">Status</TableHead>
                    <TableHead className="sticky top-0 bg-card">{t('step0.fields.employeeId')}</TableHead>
                    <TableHead className="sticky top-0 bg-card">{t('step0.fields.gender')}</TableHead>
                    <TableHead className="sticky top-0 bg-card">{t('step0.fields.position')}</TableHead>
                    <TableHead className="sticky top-0 bg-card">{t('step0.fields.orgUnitShort')}</TableHead>
                    <TableHead className="sticky top-0 bg-card">{t('step0.fields.manager')}</TableHead>
                    <TableHead className="sticky top-0 bg-card">{t('step0.fields.salaryShort')}</TableHead>
                    <TableHead className="sticky top-0 bg-card">{t('step0.fields.jobFamily')}</TableHead>
                    <TableHead className="sticky top-0 bg-card">{t('step0.fields.jobLevel')}</TableHead>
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
      </div>
    );
  }

  // Main upload view
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          {t('step0.title')}
        </h2>
        <p className="mt-1 text-muted-foreground">
          {t('step0.subtitle')}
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
                <p className="font-medium">{t('step0.downloadTemplate')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('step0.templateDesc')}
                </p>
              </div>
            </div>
            <Button onClick={handleDownloadTemplate} variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              {t('step0.downloadButton')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Field Requirements Info */}
      <Card className="card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="h-4 w-4" />
            {t('step0.requiredFields')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Badge variant="secondary" className="bg-danger/10 text-danger">{t('step0.required')}</Badge>
                {t('step0.requiredFieldsLabel')}
              </p>
              <ul className="space-y-1">
                {fieldDefinitions.filter(f => f.required).map(field => (
                  <li key={field.key} className="text-sm text-muted-foreground flex items-center gap-2">
                    <Check className="h-3 w-3 text-success" />
                    {t(field.labelKey)}
                    {field.key === 'OrganizationUnit' && <Badge variant="outline" className="text-xs ml-1"><Building2 className="h-3 w-3 mr-1" />{t('step0.new')}</Badge>}
                    {field.key === 'Manager' && <Badge variant="outline" className="text-xs ml-1"><Users className="h-3 w-3 mr-1" />{t('step0.new')}</Badge>}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Badge variant="outline">{t('common:optional')}</Badge>
                {t('step0.optionalFieldsLabel')}
              </p>
              <ul className="space-y-1">
                {fieldDefinitions.filter(f => !f.required).map(field => (
                  <li key={field.key} className="text-sm text-muted-foreground flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full border border-muted-foreground/30" />
                    {t(field.labelKey)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column - Upload */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              {t('step0.uploadTitle')}
            </CardTitle>
            <CardDescription>
              {t('step0.uploadDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <label
              htmlFor="csv-upload"
              className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-8 transition-colors hover:border-primary/50 hover:bg-muted/50 cursor-pointer"
            >
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-sm font-medium text-foreground">
                {t('step0.clickOrDrag')}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {t('step0.csvMax')}
              </p>
              <input
                id="csv-upload"
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>

            {uploadStatus === 'uploading' && (
              <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                {t('step0.uploading')}
              </div>
            )}

            {uploadStatus === 'success' && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm text-success">
                  <CheckCircle className="h-4 w-4" />
                  {t('step0.uploadSuccess', { count: employees.length })}
                </div>
                <Button onClick={handleValidate} className="w-full gap-2">
                  <ArrowRight className="h-4 w-4" />
                  {t('step0.validate')}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Column - Data Preview */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle>{t('step0.preview')}</CardTitle>
            <CardDescription>
              {employees.length > 0
                ? t('step0.previewFound', { count: employees.length })
                : t('step0.previewEmpty')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {employees.length > 0 ? (
              <div className="overflow-auto max-h-[400px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky top-0 bg-card">ID</TableHead>
                      <TableHead className="sticky top-0 bg-card">{t('step0.fields.gender')}</TableHead>
                      <TableHead className="sticky top-0 bg-card">{t('step0.fields.position')}</TableHead>
                      <TableHead className="sticky top-0 bg-card">{t('step0.fields.orgUnitShort')}</TableHead>
                      <TableHead className="sticky top-0 bg-card">{t('step0.fields.manager')}</TableHead>
                      <TableHead className="sticky top-0 bg-card text-right">{t('common:compensation.total')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((emp, index) => (
                      <TableRow
                        key={emp.id}
                        className={index % 2 === 1 ? 'bg-table-row-alt' : ''}
                      >
                        <TableCell className="font-mono text-sm">{emp.id}</TableCell>
                        <TableCell className="capitalize">{emp.gender === 'female' ? t('common:gender.femaleShort') : emp.gender === 'male' ? t('common:gender.maleShort') : t('common:gender.diverseShort')}</TableCell>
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
                {t('step0.noDataAvailable')}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
