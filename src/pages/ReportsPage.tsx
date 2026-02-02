import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWizard } from '@/contexts/WizardContext';
import { generatePdfReport } from '@/utils/pdfReportGenerator';
import { initialEmployeeData } from '@/data/employeeData';
import { toast } from 'sonner';
import { 
  ArrowLeft, FileText, Download, Calendar, Clock, 
  CheckCircle, AlertCircle, Plus, Eye 
} from 'lucide-react';

// Mock previous reports
const mockReports = [
  { 
    id: 'R001', 
    name: 'Jahresbericht 2024', 
    type: 'Jahresbericht',
    period: '2024', 
    createdAt: '2025-01-15T10:30:00', 
    createdBy: 'admin@company.de',
    status: 'final',
    format: 'PDF'
  },
  { 
    id: 'R002', 
    name: 'Q4 Analyse 2024', 
    type: 'Quartalsanalyse',
    period: 'Q4 2024', 
    createdAt: '2025-01-10T14:20:00', 
    createdBy: 'hr@company.de',
    status: 'final',
    format: 'PDF'
  },
  { 
    id: 'R003', 
    name: 'Engineering GPG Report', 
    type: 'Abteilungsbericht',
    period: '2024', 
    createdAt: '2024-12-20T09:15:00', 
    createdBy: 'admin@company.de',
    status: 'draft',
    format: 'CSV'
  },
  { 
    id: 'R004', 
    name: 'Jahresbericht 2023', 
    type: 'Jahresbericht',
    period: '2023', 
    createdAt: '2024-01-20T11:00:00', 
    createdBy: 'admin@company.de',
    status: 'final',
    format: 'PDF'
  },
];

const reportSections = [
  { id: 'summary', label: 'Zusammenfassung', description: 'Executive Summary und Kernaussagen' },
  { id: 'gpg_analysis', label: 'GPG-Analyse', description: 'Detaillierte Gender Pay Gap Analyse' },
  { id: 'comparison_groups', label: 'Vergleichsgruppen', description: 'Aufschlüsselung nach Job Families' },
  { id: 'trends', label: 'Trendanalyse', description: 'Entwicklung über Zeit' },
  { id: 'actions', label: 'Maßnahmen', description: 'Empfohlene Aktionen' },
  { id: 'methodology', label: 'Methodik', description: 'Berechnungsgrundlagen' },
];

export default function ReportsPage() {
  const navigate = useNavigate();
  const { jobFamilies, employees: contextEmployees } = useWizard();
  
  // Use context employees if available, otherwise use initial data
  const currentEmployees = contextEmployees.length > 0 ? contextEmployees : initialEmployeeData;
  const [selectedPeriod, setSelectedPeriod] = useState('2025');
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [selectedSections, setSelectedSections] = useState<string[]>(['summary', 'gpg_analysis', 'comparison_groups']);
  const [selectedFamilies, setSelectedFamilies] = useState<string[]>(['all']);

  const toggleSection = (sectionId: string) => {
    setSelectedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(s => s !== sectionId)
        : [...prev, sectionId]
    );
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('de-DE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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

          <div>
            <h1 className="text-3xl font-bold text-foreground">Compliance Reports</h1>
            <p className="mt-1 text-muted-foreground">
              Erstellen und verwalten Sie Berichte gemäß EU Pay Transparency Directive
            </p>
          </div>

          <Tabs defaultValue="create" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="create">
                <Plus className="mr-2 h-4 w-4" />
                Neuer Report
              </TabsTrigger>
              <TabsTrigger value="history">
                <Clock className="mr-2 h-4 w-4" />
                Report-Historie
              </TabsTrigger>
            </TabsList>

            <TabsContent value="create" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Report Configuration */}
                <Card className="card-shadow">
                  <CardHeader>
                    <CardTitle>Report-Konfiguration</CardTitle>
                    <CardDescription>Wählen Sie Periode und Format</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label>Berichtszeitraum</Label>
                      <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                        <SelectTrigger>
                          <SelectValue placeholder="Periode wählen" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2025">Geschäftsjahr 2025</SelectItem>
                          <SelectItem value="2024">Geschäftsjahr 2024</SelectItem>
                          <SelectItem value="2023">Geschäftsjahr 2023</SelectItem>
                          <SelectItem value="q4-2024">Q4 2024</SelectItem>
                          <SelectItem value="q3-2024">Q3 2024</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Job Families</Label>
                      <Select value={selectedFamilies[0]} onValueChange={(v) => setSelectedFamilies([v])}>
                        <SelectTrigger>
                          <SelectValue placeholder="Families wählen" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Alle Job Families</SelectItem>
                          {jobFamilies.map((fam) => (
                            <SelectItem key={fam.id} value={fam.id}>
                              {fam.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Exportformat</Label>
                      <div className="flex gap-4">
                        <Button
                          type="button"
                          variant={selectedFormat === 'pdf' ? 'default' : 'outline'}
                          onClick={() => setSelectedFormat('pdf')}
                          className="flex-1"
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          PDF
                        </Button>
                        <Button
                          type="button"
                          variant={selectedFormat === 'csv' ? 'default' : 'outline'}
                          onClick={() => setSelectedFormat('csv')}
                          className="flex-1"
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          CSV
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Section Selection */}
                <Card className="card-shadow">
                  <CardHeader>
                    <CardTitle>Report-Inhalte</CardTitle>
                    <CardDescription>Wählen Sie die einzuschließenden Abschnitte</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {reportSections.map((section) => (
                        <div
                          key={section.id}
                          className="flex items-start space-x-3 rounded-lg border p-4 hover:bg-accent/50"
                        >
                          <Checkbox
                            id={section.id}
                            checked={selectedSections.includes(section.id)}
                            onCheckedChange={() => toggleSection(section.id)}
                          />
                          <div className="flex-1">
                            <Label
                              htmlFor={section.id}
                              className="cursor-pointer font-medium"
                            >
                              {section.label}
                            </Label>
                            <p className="text-sm text-muted-foreground">
                              {section.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Preview & Generate */}
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>Report generieren</CardTitle>
                  <CardDescription>
                    {selectedSections.length} Abschnitte ausgewählt für {selectedPeriod}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div className="flex flex-wrap gap-2">
                    {selectedSections.map((sectionId) => {
                      const section = reportSections.find(s => s.id === sectionId);
                      return (
                        <Badge key={sectionId} variant="secondary">
                          {section?.label}
                        </Badge>
                      );
                    })}
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline">
                      <Eye className="mr-2 h-4 w-4" />
                      Vorschau
                    </Button>
                    <Button 
                      onClick={() => {
                        if (selectedFormat === 'pdf') {
                          generatePdfReport({
                            period: selectedPeriod,
                            sections: selectedSections,
                            employees: currentEmployees,
                          });
                          toast.success('PDF-Report wurde generiert und heruntergeladen');
                        } else {
                          toast.info('CSV-Export kommt bald');
                        }
                      }}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      {selectedFormat.toUpperCase()} generieren
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>Bisherige Reports</CardTitle>
                  <CardDescription>Alle generierten Compliance-Berichte</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Report</TableHead>
                        <TableHead>Typ</TableHead>
                        <TableHead>Periode</TableHead>
                        <TableHead>Erstellt am</TableHead>
                        <TableHead>Erstellt von</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead className="text-center">Format</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockReports.map((report, index) => (
                        <TableRow 
                          key={report.id}
                          className={index % 2 === 1 ? 'bg-table-row-alt' : ''}
                        >
                          <TableCell className="font-medium">{report.name}</TableCell>
                          <TableCell>{report.type}</TableCell>
                          <TableCell>{report.period}</TableCell>
                          <TableCell className="text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(report.createdAt)}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {report.createdBy}
                          </TableCell>
                          <TableCell className="text-center">
                            {report.status === 'final' ? (
                              <Badge className="bg-success text-success-foreground">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Final
                              </Badge>
                            ) : (
                              <Badge variant="outline">
                                <AlertCircle className="mr-1 h-3 w-3" />
                                Entwurf
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary">{report.format}</Badge>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
