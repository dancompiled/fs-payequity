import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain, Dumbbell, Shield, CloudSun } from 'lucide-react';

interface Scale {
  id: string;
  dimension: string;
  criterion: string;
  levels: { level: number; description: string }[];
}

const initialScales: Scale[] = [
  {
    id: '1',
    dimension: 'skills',
    criterion: 'Fachliche Qualifikation',
    levels: [
      { level: 1, description: 'Grundausbildung' },
      { level: 2, description: 'Berufsausbildung' },
      { level: 3, description: 'Bachelor oder gleichwertig' },
      { level: 4, description: 'Master oder gleichwertig' },
      { level: 5, description: 'Promotion oder spezielle Zertifizierungen' },
    ],
  },
  {
    id: '2',
    dimension: 'skills',
    criterion: 'Berufserfahrung',
    levels: [
      { level: 1, description: '0-2 Jahre' },
      { level: 2, description: '2-5 Jahre' },
      { level: 3, description: '5-10 Jahre' },
      { level: 4, description: '10-15 Jahre' },
      { level: 5, description: '> 15 Jahre' },
    ],
  },
  {
    id: '3',
    dimension: 'effort',
    criterion: 'Physische Belastung',
    levels: [
      { level: 1, description: 'Keine physische Belastung' },
      { level: 2, description: 'Leichte Belastung (Büroarbeit)' },
      { level: 3, description: 'Mittlere Belastung' },
      { level: 4, description: 'Hohe Belastung' },
      { level: 5, description: 'Sehr hohe Belastung' },
    ],
  },
  {
    id: '4',
    dimension: 'effort',
    criterion: 'Psychische Belastung',
    levels: [
      { level: 1, description: 'Geringe mentale Anforderungen' },
      { level: 2, description: 'Normale Anforderungen' },
      { level: 3, description: 'Erhöhte Anforderungen' },
      { level: 4, description: 'Hohe Stressbelastung' },
      { level: 5, description: 'Extreme Stressbelastung' },
    ],
  },
  {
    id: '5',
    dimension: 'responsibility',
    criterion: 'Personalverantwortung',
    levels: [
      { level: 1, description: 'Keine Personalverantwortung' },
      { level: 2, description: '1-3 Mitarbeiter' },
      { level: 3, description: '4-10 Mitarbeiter' },
      { level: 4, description: '11-50 Mitarbeiter' },
      { level: 5, description: '> 50 Mitarbeiter' },
    ],
  },
  {
    id: '6',
    dimension: 'responsibility',
    criterion: 'Budgetverantwortung',
    levels: [
      { level: 1, description: 'Keine Budgetverantwortung' },
      { level: 2, description: 'Bis 50.000 €' },
      { level: 3, description: '50.000 - 500.000 €' },
      { level: 4, description: '500.000 - 5 Mio. €' },
      { level: 5, description: '> 5 Mio. €' },
    ],
  },
  {
    id: '7',
    dimension: 'workingConditions',
    criterion: 'Arbeitsumgebung',
    levels: [
      { level: 1, description: 'Ideale Bürobedingungen' },
      { level: 2, description: 'Standard Büro' },
      { level: 3, description: 'Wechselnde Umgebungen' },
      { level: 4, description: 'Erschwerte Bedingungen' },
      { level: 5, description: 'Gefährliche Umgebung' },
    ],
  },
  {
    id: '8',
    dimension: 'workingConditions',
    criterion: 'Arbeitszeiten',
    levels: [
      { level: 1, description: 'Reguläre Bürozeiten' },
      { level: 2, description: 'Flexible Zeiten' },
      { level: 3, description: 'Gelegentliche Überstunden' },
      { level: 4, description: 'Regelmäßige Überstunden/Bereitschaft' },
      { level: 5, description: 'Schichtarbeit/24-7 Verfügbarkeit' },
    ],
  },
];

const dimensionInfo = {
  skills: { name: 'Kompetenzen', icon: <Brain className="h-5 w-5" /> },
  effort: { name: 'Belastung', icon: <Dumbbell className="h-5 w-5" /> },
  responsibility: { name: 'Verantwortung', icon: <Shield className="h-5 w-5" /> },
  workingConditions: { name: 'Arbeitsbedingungen', icon: <CloudSun className="h-5 w-5" /> },
};

export default function Step4CriterionScales() {
  const [scales, setScales] = useState(initialScales);
  const [activeTab, setActiveTab] = useState('skills');

  const handleScaleChange = (scaleId: string, level: number, description: string) => {
    setScales((prev) =>
      prev.map((scale) =>
        scale.id === scaleId
          ? {
              ...scale,
              levels: scale.levels.map((l) =>
                l.level === level ? { ...l, description } : l
              ),
            }
          : scale
      )
    );
  };

  const filteredScales = scales.filter((s) => s.dimension === activeTab);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          Schritt 4: Kriterien-Skalen
        </h2>
        <p className="mt-1 text-muted-foreground">
          Definieren Sie Bewertungsskalen (1-5) für jedes Unterkriterium
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          {Object.entries(dimensionInfo).map(([key, info]) => (
            <TabsTrigger key={key} value={key} className="flex items-center gap-2">
              {info.icon}
              <span className="hidden sm:inline">{info.name}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.keys(dimensionInfo).map((dimension) => (
          <TabsContent key={dimension} value={dimension}>
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {dimensionInfo[dimension as keyof typeof dimensionInfo].icon}
                  {dimensionInfo[dimension as keyof typeof dimensionInfo].name}
                </CardTitle>
                <CardDescription>
                  Passen Sie die Beschreibungen für jede Stufe an
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {scales
                    .filter((s) => s.dimension === dimension)
                    .map((scale) => (
                      <div key={scale.id} className="space-y-4">
                        <h4 className="font-medium text-foreground">{scale.criterion}</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-24">Stufe</TableHead>
                              <TableHead>Beschreibung</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {scale.levels.map((level, index) => (
                              <TableRow
                                key={level.level}
                                className={index % 2 === 1 ? 'bg-table-row-alt' : ''}
                              >
                                <TableCell>
                                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                                    {level.level}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Input
                                    value={level.description}
                                    onChange={(e) =>
                                      handleScaleChange(scale.id, level.level, e.target.value)
                                    }
                                    className="border-transparent hover:border-border focus:border-primary"
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
