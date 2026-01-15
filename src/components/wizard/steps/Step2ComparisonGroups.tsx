import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/ui/status-badge';
import { useWizard } from '@/contexts/WizardContext';
import { Users, Pencil } from 'lucide-react';
import { ComparisonGroup } from '@/types/payequity';
import { useEffect } from 'react';

const mockComparisonGroups: ComparisonGroup[] = [
  { id: '1', jobFamily: 'Engineering', jobLevel: 'Junior', maleCount: 8, femaleCount: 5, diverseCount: 1, gpg: 2.1, status: 'green' },
  { id: '2', jobFamily: 'Engineering', jobLevel: 'Mid-Level', maleCount: 12, femaleCount: 8, diverseCount: 2, gpg: 4.8, status: 'yellow' },
  { id: '3', jobFamily: 'Engineering', jobLevel: 'Senior', maleCount: 15, femaleCount: 6, diverseCount: 1, gpg: 7.2, status: 'red' },
  { id: '4', jobFamily: 'Engineering', jobLevel: 'Lead', maleCount: 5, femaleCount: 2, diverseCount: 0, gpg: 3.5, status: 'green' },
  { id: '5', jobFamily: 'Sales', jobLevel: 'Junior', maleCount: 6, femaleCount: 8, diverseCount: 1, gpg: -1.2, status: 'green' },
  { id: '6', jobFamily: 'Sales', jobLevel: 'Senior', maleCount: 4, femaleCount: 3, diverseCount: 0, gpg: 5.8, status: 'red' },
  { id: '7', jobFamily: 'Sales', jobLevel: 'Manager', maleCount: 3, femaleCount: 1, diverseCount: 0, gpg: 8.1, status: 'red' },
  { id: '8', jobFamily: 'HR', jobLevel: 'Specialist', maleCount: 2, femaleCount: 6, diverseCount: 1, gpg: -2.3, status: 'green' },
  { id: '9', jobFamily: 'HR', jobLevel: 'Manager', maleCount: 1, femaleCount: 2, diverseCount: 0, gpg: 1.5, status: 'green' },
];

export default function Step2ComparisonGroups() {
  const { comparisonGroups, setComparisonGroups } = useWizard();

  useEffect(() => {
    if (comparisonGroups.length === 0) {
      setComparisonGroups(mockComparisonGroups);
    }
  }, [comparisonGroups, setComparisonGroups]);

  const displayGroups = comparisonGroups.length > 0 ? comparisonGroups : mockComparisonGroups;

  const getGpgDisplay = (gpg: number) => {
    const sign = gpg > 0 ? '+' : '';
    return `${sign}${gpg.toFixed(1)}%`;
  };

  const criticalGroups = displayGroups.filter((g) => g.status === 'red').length;
  const warningGroups = displayGroups.filter((g) => g.status === 'yellow').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          Schritt 2: Vergleichsgruppen (Art. 10)
        </h2>
        <p className="mt-1 text-muted-foreground">
          Automatisch generierte Vergleichsgruppen basierend auf Job Family und Level
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Gesamt Gruppen</p>
                <p className="text-3xl font-bold text-foreground">{displayGroups.length}</p>
              </div>
              <Users className="h-10 w-10 text-primary opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="card-shadow border-danger/30">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Kritisch (GPG &gt;5%)</p>
                <p className="text-3xl font-bold text-danger">{criticalGroups}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-danger/10">
                <span className="text-lg font-bold text-danger">!</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-shadow border-warning/30">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Warnungen (GPG 3-5%)</p>
                <p className="text-3xl font-bold text-warning">{warningGroups}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/10">
                <span className="text-lg font-bold text-warning">⚠</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Groups Table */}
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle>Vergleichsgruppen</CardTitle>
          <CardDescription>
            Gender Pay Gap (GPG) berechnet als (Durchschnitt Männer - Durchschnitt Frauen) / Durchschnitt Männer × 100
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job Family</TableHead>
                <TableHead>Level</TableHead>
                <TableHead className="text-center">Männer</TableHead>
                <TableHead className="text-center">Frauen</TableHead>
                <TableHead className="text-center">Divers</TableHead>
                <TableHead className="text-center">GPG</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Aktion</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayGroups.map((group, index) => (
                <TableRow
                  key={group.id}
                  className={index % 2 === 1 ? 'bg-table-row-alt' : ''}
                >
                  <TableCell className="font-medium">{group.jobFamily}</TableCell>
                  <TableCell>{group.jobLevel}</TableCell>
                  <TableCell className="text-center">{group.maleCount}</TableCell>
                  <TableCell className="text-center">{group.femaleCount}</TableCell>
                  <TableCell className="text-center">{group.diverseCount}</TableCell>
                  <TableCell className="text-center font-mono">
                    {getGpgDisplay(group.gpg)}
                  </TableCell>
                  <TableCell className="text-center">
                    <StatusBadge status={group.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
