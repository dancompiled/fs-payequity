import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useWizard } from '@/contexts/WizardContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { 
  AlertTriangle, TrendingDown, TrendingUp, FileText, Filter, 
  ChevronDown, Users, Building2, ClipboardList, Upload, ChevronRight 
} from 'lucide-react';

const mockChartData = [
  { name: 'Eng. Junior', mean: 2.1, median: 1.8 },
  { name: 'Eng. Mid', mean: 4.8, median: 4.2 },
  { name: 'Eng. Senior', mean: 7.2, median: 6.8 },
  { name: 'Eng. Lead', mean: 3.5, median: 3.1 },
  { name: 'Sales Junior', mean: -1.2, median: -0.8 },
  { name: 'Sales Senior', mean: 5.8, median: 5.2 },
  { name: 'Sales Mgr', mean: 8.1, median: 7.5 },
  { name: 'HR Spec', mean: -2.3, median: -1.9 },
  { name: 'HR Mgr', mean: 1.5, median: 1.2 },
];

const alertGroups = [
  { jobFamily: 'Engineering', jobLevel: 'Senior', gpg: 7.2, employees: 22 },
  { jobFamily: 'Sales', jobLevel: 'Manager', gpg: 8.1, employees: 4 },
  { jobFamily: 'Sales', jobLevel: 'Senior', gpg: 5.8, employees: 7 },
];

export default function DashboardPage() {
  const { jobFamilies, employees } = useWizard();
  const navigate = useNavigate();
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('2025');

  const quickActions = [
    {
      title: 'Mitarbeiter',
      description: 'Übersicht aller Mitarbeiter und Profile',
      icon: Users,
      count: employees.length || 156,
      path: '/employees',
      color: 'text-primary',
    },
    {
      title: 'Jobarchitektur',
      description: 'Job Families, Levels und Positionen',
      icon: Building2,
      count: jobFamilies.length,
      path: '/job-architecture',
      color: 'text-secondary',
    },
    {
      title: 'Reports',
      description: 'Compliance-Berichte erstellen',
      icon: ClipboardList,
      count: 3,
      path: '/reports',
      color: 'text-warning',
    },
    {
      title: 'Daten-Setup',
      description: 'Wizard zur Dateneinrichtung starten',
      icon: Upload,
      path: '/wizard',
      color: 'text-muted-foreground',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Page Title */}
          <div>
            <h1 className="text-3xl font-bold text-foreground">Pay Gap Dashboard</h1>
            <p className="mt-1 text-muted-foreground">
              Übersicht und Analyse gemäß Art. 9 & 10 der EU Pay Transparency Directive
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => (
              <Card 
                key={action.title}
                className="card-shadow cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg"
                onClick={() => navigate(action.path)}
              >
                <CardContent className="flex items-center justify-between p-6">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{action.title}</p>
                    <p className="text-2xl font-bold text-foreground">
                      {action.count !== undefined ? action.count : ''}
                    </p>
                    <p className="text-xs text-muted-foreground">{action.description}</p>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <action.icon className={`h-8 w-8 ${action.color}`} />
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Filters */}
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Filter:</span>
                </div>
                <Select value={selectedFamily} onValueChange={setSelectedFamily}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Job Family" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Families</SelectItem>
                    {jobFamilies.map((fam) => (
                      <SelectItem key={fam.id} value={fam.id}>
                        {fam.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Levels</SelectItem>
                    <SelectItem value="junior">Junior</SelectItem>
                    <SelectItem value="mid">Mid-Level</SelectItem>
                    <SelectItem value="senior">Senior</SelectItem>
                    <SelectItem value="lead">Lead/Manager</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Periode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2025">2025</SelectItem>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Alert Panel */}
          {alertGroups.length > 0 && (
            <Card className="card-shadow border-danger/30 bg-danger/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-danger">
                  <AlertTriangle className="h-5 w-5" />
                  Kritische Abweichungen (&gt;5% GPG)
                </CardTitle>
                <CardDescription>
                  Diese Gruppen erfordern gemäß Art. 10 eine Analyse und ggf. Maßnahmen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  {alertGroups.map((group, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border border-danger/30 bg-card p-4"
                    >
                      <div>
                        <p className="font-medium text-foreground">
                          {group.jobFamily} - {group.jobLevel}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {group.employees} Mitarbeiter
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-danger">+{group.gpg}%</p>
                        <StatusBadge status="red" label="Kritisch" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Gender Pay Gap nach Vergleichsgruppe</CardTitle>
                <CardDescription>Mean & Median GPG (in %)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={mockChartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11 }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        className="fill-muted-foreground"
                      />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `${value}%`}
                        className="fill-muted-foreground"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => [`${value.toFixed(1)}%`, '']}
                      />
                      <Legend />
                      <Bar dataKey="mean" name="Mean GPG" fill="hsl(211, 100%, 50%)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="median" name="Median GPG" fill="hsl(134, 61%, 41%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Übersicht nach Status</CardTitle>
                <CardDescription>Verteilung der Vergleichsgruppen</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-4 w-4 rounded-full bg-success" />
                        <span className="font-medium">OK (GPG &lt;3%)</span>
                      </div>
                      <span className="text-2xl font-bold text-success">5</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full w-[55%] bg-success" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-4 w-4 rounded-full bg-warning" />
                        <span className="font-medium">Warnung (3-5%)</span>
                      </div>
                      <span className="text-2xl font-bold text-warning">1</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full w-[11%] bg-warning" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-4 w-4 rounded-full bg-danger" />
                        <span className="font-medium">Kritisch (&gt;5%)</span>
                      </div>
                      <span className="text-2xl font-bold text-danger">3</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full w-[33%] bg-danger" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Table */}
          <Card className="card-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Detailansicht Vergleichsgruppen</CardTitle>
                  <CardDescription>Klicken Sie auf eine Zeile für Drilldown</CardDescription>
                </div>
                <Button onClick={() => navigate('/reports')}>
                  <FileText className="mr-2 h-4 w-4" />
                  Report generieren
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job Family</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead className="text-center">Mitarbeiter</TableHead>
                    <TableHead className="text-center">Mean GPG</TableHead>
                    <TableHead className="text-center">Median GPG</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Trend</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockChartData.map((row, index) => {
                    const status = Math.abs(row.mean) < 3 ? 'green' : Math.abs(row.mean) < 5 ? 'yellow' : 'red';
                    const trend = row.mean > 0 ? 'up' : 'down';
                    return (
                      <TableRow
                        key={index}
                        className={`cursor-pointer hover:bg-accent ${
                          index % 2 === 1 ? 'bg-table-row-alt' : ''
                        }`}
                      >
                        <TableCell className="font-medium">{row.name.split(' ')[0]}</TableCell>
                        <TableCell>{row.name.split(' ')[1]}</TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            {Math.floor(Math.random() * 20) + 5}
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-mono">
                          {row.mean > 0 ? '+' : ''}{row.mean.toFixed(1)}%
                        </TableCell>
                        <TableCell className="text-center font-mono">
                          {row.median > 0 ? '+' : ''}{row.median.toFixed(1)}%
                        </TableCell>
                        <TableCell className="text-center">
                          <StatusBadge status={status} />
                        </TableCell>
                        <TableCell className="text-center">
                          {trend === 'up' ? (
                            <TrendingUp className="mx-auto h-4 w-4 text-danger" />
                          ) : (
                            <TrendingDown className="mx-auto h-4 w-4 text-success" />
                          )}
                        </TableCell>
                        <TableCell>
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
