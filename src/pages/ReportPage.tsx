import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useWizard } from '@/contexts/WizardContext';
import { FileText, Download, FileSpreadsheet, ArrowLeft, Eye } from 'lucide-react';

const reportSections = [
  { id: 'summary', label: 'Executive Summary', description: 'Übersicht der wichtigsten Kennzahlen' },
  { id: 'methodology', label: 'Methodik', description: 'Beschreibung der Analysemethoden' },
  { id: 'comparison', label: 'Vergleichsgruppen', description: 'Detaillierte Analyse je Gruppe' },
  { id: 'criteria', label: 'Kriterien-Framework', description: 'Dokumentation der verwendeten Kriterien' },
  { id: 'profiles', label: 'Anforderungsprofile', description: 'Job-Level-Bewertungen' },
  { id: 'gaps', label: 'Pay Gap Analyse', description: 'GPG-Berechnung und Visualisierung' },
  { id: 'actions', label: 'Maßnahmenempfehlungen', description: 'Handlungsempfehlungen bei Abweichungen' },
];

export default function ReportPage() {
  const navigate = useNavigate();
  const { jobFamilies } = useWizard();
  const [selectedPeriod, setSelectedPeriod] = useState('2025');
  const [selectedSections, setSelectedSections] = useState<string[]>(
    reportSections.map((s) => s.id)
  );
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSectionToggle = (sectionId: string) => {
    setSelectedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleGenerate = (format: 'pdf' | 'csv') => {
    setIsGenerating(true);
    // Simulate report generation
    setTimeout(() => {
      setIsGenerating(false);
      // In a real app, this would trigger a download
      alert(`${format.toUpperCase()} Report wird heruntergeladen...`);
    }, 2000);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/wizard')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zum Dashboard
            </Button>
          </div>

          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              Compliance Report Generator
            </h1>
            <p className="mt-1 text-muted-foreground">
              Erstellen Sie einen PDF- oder CSV-Bericht für die EU-Transparenzrichtlinie
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Configuration */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>Berichtszeitraum</CardTitle>
                  <CardDescription>
                    Wählen Sie den Zeitraum für den Report
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Berichtsperiode</Label>
                      <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2025">2025</SelectItem>
                          <SelectItem value="2024">2024</SelectItem>
                          <SelectItem value="2023">2023</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Job Families</Label>
                      <Select defaultValue="all">
                        <SelectTrigger>
                          <SelectValue />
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
                  </div>
                </CardContent>
              </Card>

              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>Berichtsabschnitte</CardTitle>
                  <CardDescription>
                    Wählen Sie die Abschnitte, die im Report enthalten sein sollen
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reportSections.map((section) => (
                      <div
                        key={section.id}
                        className="flex items-start space-x-3 rounded-lg border border-border p-4 hover:bg-accent/50 transition-colors"
                      >
                        <Checkbox
                          id={section.id}
                          checked={selectedSections.includes(section.id)}
                          onCheckedChange={() => handleSectionToggle(section.id)}
                        />
                        <div className="flex-1">
                          <label
                            htmlFor={section.id}
                            className="font-medium text-foreground cursor-pointer"
                          >
                            {section.label}
                          </label>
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

            {/* Actions */}
            <div className="space-y-6">
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>Report erstellen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => handleGenerate('pdf')}
                    disabled={isGenerating || selectedSections.length === 0}
                  >
                    {isGenerating ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent mr-2" />
                    ) : (
                      <FileText className="mr-2 h-4 w-4" />
                    )}
                    PDF generieren
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    size="lg"
                    onClick={() => handleGenerate('csv')}
                    disabled={isGenerating || selectedSections.length === 0}
                  >
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                    CSV exportieren
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full"
                    disabled={selectedSections.length === 0}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Vorschau anzeigen
                  </Button>
                </CardContent>
              </Card>

              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle className="text-sm">Ausgewählte Abschnitte</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">
                    {selectedSections.length}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    von {reportSections.length} Abschnitten
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
