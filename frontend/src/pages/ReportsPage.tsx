import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFormatting } from '@/hooks/useFormatting';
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
import { useReports, useCreateReport, useDeleteReport } from '@/hooks/useReports';
import { useJobFamilies } from '@/hooks/useJobFamilies';
import { generatePdfReport } from '@/utils/pdfReportGenerator';
import { toast } from 'sonner';
import {
  ArrowLeft, FileText, Download, Calendar, Clock,
  CheckCircle, AlertCircle, Plus, Eye, Loader2, Trash2
} from 'lucide-react';

export default function ReportsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation('reports');
  const { formatDate } = useFormatting();
  const { data: apiReports, isLoading } = useReports();
  const { data: apiFamilies } = useJobFamilies();
  const createMutation = useCreateReport();
  const deleteMutation = useDeleteReport();

  const jobFamilies = apiFamilies?.map(f => ({ id: f.id, name: f.name })) || [];

  const reportSections = [
    { id: 'summary', label: t('sections.summary'), description: t('sections.summaryDesc') },
    { id: 'gpg_analysis', label: t('sections.gpgAnalysis'), description: t('sections.gpgAnalysisDesc') },
    { id: 'comparison_groups', label: t('sections.comparisonGroups'), description: t('sections.comparisonGroupsDesc') },
    { id: 'trends', label: t('sections.trends'), description: t('sections.trendsDesc') },
    { id: 'actions', label: t('sections.actions'), description: t('sections.actionsDesc') },
    { id: 'methodology', label: t('sections.methodology'), description: t('sections.methodologyDesc') },
  ];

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

  const handleGenerate = async () => {
    try {
      await createMutation.mutateAsync({
        title: `Report ${selectedPeriod}`,
        report_period: selectedPeriod,
        format: selectedFormat,
        sections: selectedSections,
        job_family_scope: selectedFamilies[0] === 'all' ? null : selectedFamilies,
      });

      if (selectedFormat === 'pdf') {
        generatePdfReport({
          period: selectedPeriod,
          sections: selectedSections,
        });
        toast.success(t('generate.pdfSuccess'));
      } else {
        toast.success(t('generate.createSuccess'));
      }
    } catch (err: any) {
      toast.error(err.message || t('generate.createError'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success(t('history.deleteSuccess'));
    } catch (err: any) {
      toast.error(err.message || t('history.deleteError'));
    }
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
            <h1 className="text-3xl font-bold text-foreground">{t('title')}</h1>
            <p className="mt-1 text-muted-foreground">
              {t('subtitle')}
            </p>
          </div>

          <Tabs defaultValue="create" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="create">
                <Plus className="mr-2 h-4 w-4" />
                {t('tabs.create')}
              </TabsTrigger>
              <TabsTrigger value="history">
                <Clock className="mr-2 h-4 w-4" />
                {t('tabs.history')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="create" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Report Configuration */}
                <Card className="card-shadow">
                  <CardHeader>
                    <CardTitle>{t('config.title')}</CardTitle>
                    <CardDescription>{t('config.description')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label>{t('config.period')}</Label>
                      <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('config.periodPlaceholder')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2025">{t('config.fiscalYear', { year: '2025' })}</SelectItem>
                          <SelectItem value="2024">{t('config.fiscalYear', { year: '2024' })}</SelectItem>
                          <SelectItem value="2023">{t('config.fiscalYear', { year: '2023' })}</SelectItem>
                          <SelectItem value="q4-2024">Q4 2024</SelectItem>
                          <SelectItem value="q3-2024">Q3 2024</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>{t('config.jobFamilies')}</Label>
                      <Select value={selectedFamilies[0]} onValueChange={(v) => setSelectedFamilies([v])}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('config.familiesPlaceholder')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t('config.allFamilies')}</SelectItem>
                          {jobFamilies.map((fam) => (
                            <SelectItem key={fam.id} value={fam.id}>
                              {fam.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>{t('config.format')}</Label>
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
                    <CardTitle>{t('sections.title')}</CardTitle>
                    <CardDescription>{t('sections.description')}</CardDescription>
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
                  <CardTitle>{t('generate.title')}</CardTitle>
                  <CardDescription>
                    {t('generate.sectionsSelected', { count: selectedSections.length, period: selectedPeriod })}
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
                      {t('generate.preview')}
                    </Button>
                    <Button
                      onClick={handleGenerate}
                      disabled={createMutation.isPending}
                    >
                      {createMutation.isPending ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="mr-2 h-4 w-4" />
                      )}
                      {t('generate.generateFormat', { format: selectedFormat.toUpperCase() })}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>{t('history.title')}</CardTitle>
                  <CardDescription>{t('history.description')}</CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                      <span className="ml-3 text-muted-foreground">{t('history.loading')}</span>
                    </div>
                  ) : !apiReports || apiReports.length === 0 ? (
                    <div className="py-12 text-center text-muted-foreground">
                      {t('history.empty')}
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t('history.table.report')}</TableHead>
                          <TableHead>{t('history.table.period')}</TableHead>
                          <TableHead>{t('history.table.createdAt')}</TableHead>
                          <TableHead>{t('history.table.createdBy')}</TableHead>
                          <TableHead className="text-center">{t('history.table.status')}</TableHead>
                          <TableHead className="text-center">{t('history.table.format')}</TableHead>
                          <TableHead />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {apiReports.map((report, index) => (
                          <TableRow
                            key={report.id}
                            className={index % 2 === 1 ? 'bg-table-row-alt' : ''}
                          >
                            <TableCell className="font-medium">{report.title}</TableCell>
                            <TableCell>{report.report_period}</TableCell>
                            <TableCell className="text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(report.created_at, 'datetime')}
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {report.generated_by}
                            </TableCell>
                            <TableCell className="text-center">
                              {report.status === 'final' || report.status === 'generated' ? (
                                <Badge className="bg-success text-success-foreground">
                                  <CheckCircle className="mr-1 h-3 w-3" />
                                  {t('history.statusFinal')}
                                </Badge>
                              ) : (
                                <Badge variant="outline">
                                  <AlertCircle className="mr-1 h-3 w-3" />
                                  {report.status}
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant="secondary">{report.format?.toUpperCase() || 'PDF'}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="sm">
                                  <Download className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(report.id);
                                  }}
                                  disabled={deleteMutation.isPending}
                                >
                                  <Trash2 className="h-4 w-4 text-danger" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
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
