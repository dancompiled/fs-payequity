import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ActionsPanel } from '@/components/dashboard/ActionsPanel';
import { useWizard } from '@/contexts/WizardContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { 
  AlertTriangle, TrendingDown, TrendingUp, FileText, Filter, 
  ChevronDown, ChevronUp, Users, Building2, ClipboardList, Upload, ChevronRight, ArrowUpDown
} from 'lucide-react';

// Extended mock data with job family and level
const mockChartData = [
  { name: 'Eng. Junior', jobFamily: 'Engineering', jobLevel: 'Junior', mean: 2.1, median: 1.8, employees: 12 },
  { name: 'Eng. Mid', jobFamily: 'Engineering', jobLevel: 'Mid-Level', mean: 4.8, median: 4.2, employees: 18 },
  { name: 'Eng. Senior', jobFamily: 'Engineering', jobLevel: 'Senior', mean: 7.2, median: 6.8, employees: 22 },
  { name: 'Eng. Lead', jobFamily: 'Engineering', jobLevel: 'Lead', mean: 3.5, median: 3.1, employees: 8 },
  { name: 'Sales Junior', jobFamily: 'Sales', jobLevel: 'Junior', mean: -1.2, median: -0.8, employees: 6 },
  { name: 'Sales Senior', jobFamily: 'Sales', jobLevel: 'Senior', mean: 5.8, median: 5.2, employees: 7 },
  { name: 'Sales Mgr', jobFamily: 'Sales', jobLevel: 'Manager', mean: 8.1, median: 7.5, employees: 4 },
  { name: 'HR Spec', jobFamily: 'HR', jobLevel: 'Specialist', mean: -2.3, median: -1.9, employees: 5 },
  { name: 'HR Mgr', jobFamily: 'HR', jobLevel: 'Manager', mean: 1.5, median: 1.2, employees: 3 },
];

type SortField = 'name' | 'employees' | 'mean' | 'median' | 'status';
type SortDirection = 'asc' | 'desc';

const getStatus = (gpg: number): 'green' | 'yellow' | 'red' => {
  const absGpg = Math.abs(gpg);
  if (absGpg < 3) return 'green';
  if (absGpg < 5) return 'yellow';
  return 'red';
};

export default function DashboardPage() {
  const { jobFamilies, employees } = useWizard();
  const navigate = useNavigate();
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('2025');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [selectedBarIndex, setSelectedBarIndex] = useState<number | null>(null);

  // Filter data based on selected filters
  const filteredData = useMemo(() => {
    return mockChartData.filter((row) => {
      const matchesFamily = selectedFamily === 'all' || row.jobFamily === selectedFamily;
      const matchesLevel = selectedLevel === 'all' || row.jobLevel.toLowerCase().includes(selectedLevel.toLowerCase());
      return matchesFamily && matchesLevel;
    });
  }, [selectedFamily, selectedLevel]);

  // Compute alert groups from filtered data
  const alertGroups = useMemo(() => {
    return filteredData.filter((row) => Math.abs(row.mean) > 5);
  }, [filteredData]);

  // Sort table data
  const sortedData = useMemo(() => {
    const data = [...filteredData];
    data.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'employees':
          comparison = a.employees - b.employees;
          break;
        case 'mean':
          comparison = a.mean - b.mean;
          break;
        case 'median':
          comparison = a.median - b.median;
          break;
        case 'status':
          const statusOrder = { green: 0, yellow: 1, red: 2 };
          comparison = statusOrder[getStatus(a.mean)] - statusOrder[getStatus(b.mean)];
          break;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    return data;
  }, [filteredData, sortField, sortDirection]);

  // Status summary from filtered data
  const statusSummary = useMemo(() => {
    const ok = filteredData.filter((r) => getStatus(r.mean) === 'green').length;
    const warning = filteredData.filter((r) => getStatus(r.mean) === 'yellow').length;
    const critical = filteredData.filter((r) => getStatus(r.mean) === 'red').length;
    const total = filteredData.length || 1;
    return { ok, warning, critical, total };
  }, [filteredData]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleBarClick = (data: any, index: number) => {
    setSelectedBarIndex(index);
    // Navigate to employees filtered by job family
    const item = filteredData[index];
    if (item) {
      navigate(`/employees?family=${encodeURIComponent(item.jobFamily)}&level=${encodeURIComponent(item.jobLevel)}`);
    }
  };

  const handleStatusClick = (status: 'green' | 'yellow' | 'red') => {
    // Filter to show only that status in table - scroll to table
    const statusLevelMap = { green: 'ok', yellow: 'warning', red: 'critical' };
    const tableSection = document.getElementById('comparison-table');
    if (tableSection) {
      tableSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAlertGroupClick = (group: typeof mockChartData[0]) => {
    navigate(`/employees?family=${encodeURIComponent(group.jobFamily)}&level=${encodeURIComponent(group.jobLevel)}`);
  };

  const handleRowClick = (row: typeof mockChartData[0]) => {
    navigate(`/employees?family=${encodeURIComponent(row.jobFamily)}&level=${encodeURIComponent(row.jobLevel)}`);
  };

  const SortableHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <TableHead
      className="cursor-pointer select-none hover:bg-muted/50 transition-colors"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        {sortField === field ? (
          sortDirection === 'asc' ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )
        ) : (
          <ArrowUpDown className="h-4 w-4 opacity-30" />
        )}
      </div>
    </TableHead>
  );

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

  // Available job families for filter
  const availableFamilies = useMemo(() => {
    const families = [...new Set(mockChartData.map((r) => r.jobFamily))];
    return families;
  }, []);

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
                    {availableFamilies.map((fam) => (
                      <SelectItem key={fam} value={fam}>
                        {fam}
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
                    <SelectItem value="lead">Lead</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="specialist">Specialist</SelectItem>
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
                {(selectedFamily !== 'all' || selectedLevel !== 'all') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedFamily('all');
                      setSelectedLevel('all');
                    }}
                  >
                    Filter zurücksetzen
                  </Button>
                )}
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
                      className="flex items-center justify-between rounded-lg border border-danger/30 bg-card p-4 cursor-pointer hover:bg-accent/50 transition-colors"
                      onClick={() => handleAlertGroupClick(group)}
                    >
                      <div>
                        <p className="font-medium text-foreground">
                          {group.jobFamily} - {group.jobLevel}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {group.employees} Mitarbeiter
                        </p>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <div>
                          <p className="text-xl font-bold text-danger">
                            {group.mean > 0 ? '+' : ''}{group.mean}%
                          </p>
                          <StatusBadge status="red" label="Kritisch" />
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions Panel */}
          <ActionsPanel 
            criticalGroups={alertGroups.map(g => ({
              name: g.name,
              jobFamily: g.jobFamily,
              jobLevel: g.jobLevel,
              gpg: g.mean,
              employees: g.employees,
            }))}
          />

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Gender Pay Gap nach Vergleichsgruppe</CardTitle>
                <CardDescription>
                  Mean & Median GPG (in %) – Klicken Sie auf einen Balken für Details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={filteredData} 
                      margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                      onClick={(e) => {
                        if (e && e.activeTooltipIndex !== undefined) {
                          handleBarClick(e, e.activeTooltipIndex);
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    >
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
                        labelFormatter={(label) => `${label} – Klicken für Details`}
                      />
                      <Legend />
                      <Bar 
                        dataKey="mean" 
                        name="Mean GPG" 
                        fill="hsl(211, 100%, 50%)" 
                        radius={[4, 4, 0, 0]}
                        className="cursor-pointer"
                      >
                        {filteredData.map((entry, index) => (
                          <Cell
                            key={`mean-${index}`}
                            fill={selectedBarIndex === index ? 'hsl(211, 100%, 40%)' : 'hsl(211, 100%, 50%)'}
                          />
                        ))}
                      </Bar>
                      <Bar 
                        dataKey="median" 
                        name="Median GPG" 
                        fill="hsl(134, 61%, 41%)" 
                        radius={[4, 4, 0, 0]}
                        className="cursor-pointer"
                      >
                        {filteredData.map((entry, index) => (
                          <Cell
                            key={`median-${index}`}
                            fill={selectedBarIndex === index ? 'hsl(134, 61%, 31%)' : 'hsl(134, 61%, 41%)'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Übersicht nach Status</CardTitle>
                <CardDescription>
                  Verteilung der Vergleichsgruppen – Klicken für Details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div
                    className="space-y-4 p-3 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleStatusClick('green')}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-4 w-4 rounded-full bg-success" />
                        <span className="font-medium">OK (GPG &lt;3%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-success">{statusSummary.ok}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-success transition-all duration-300"
                        style={{ width: `${(statusSummary.ok / statusSummary.total) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div
                    className="space-y-4 p-3 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleStatusClick('yellow')}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-4 w-4 rounded-full bg-warning" />
                        <span className="font-medium">Warnung (3-5%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-warning">{statusSummary.warning}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-warning transition-all duration-300"
                        style={{ width: `${(statusSummary.warning / statusSummary.total) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div
                    className="space-y-4 p-3 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleStatusClick('red')}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-4 w-4 rounded-full bg-danger" />
                        <span className="font-medium">Kritisch (&gt;5%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-danger">{statusSummary.critical}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-danger transition-all duration-300"
                        style={{ width: `${(statusSummary.critical / statusSummary.total) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Table */}
          <Card className="card-shadow" id="comparison-table">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Detailansicht Vergleichsgruppen</CardTitle>
                  <CardDescription>
                    Klicken Sie auf eine Spaltenüberschrift zum Sortieren, auf eine Zeile für Drilldown
                  </CardDescription>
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
                    <SortableHeader field="name">Job Family / Level</SortableHeader>
                    <SortableHeader field="employees">
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        Mitarbeiter
                      </span>
                    </SortableHeader>
                    <SortableHeader field="mean">Mean GPG</SortableHeader>
                    <SortableHeader field="median">Median GPG</SortableHeader>
                    <SortableHeader field="status">Status</SortableHeader>
                    <TableHead className="text-center">Trend</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        Keine Daten für die gewählten Filter gefunden
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedData.map((row, index) => {
                      const status = getStatus(row.mean);
                      const trend = row.mean > 0 ? 'up' : 'down';
                      return (
                        <TableRow
                          key={index}
                          className={`cursor-pointer hover:bg-accent ${
                            index % 2 === 1 ? 'bg-table-row-alt' : ''
                          }`}
                          onClick={() => handleRowClick(row)}
                        >
                          <TableCell className="font-medium">
                            {row.jobFamily} – {row.jobLevel}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4 text-muted-foreground" />
                              {row.employees}
                            </div>
                          </TableCell>
                          <TableCell className="font-mono">
                            {row.mean > 0 ? '+' : ''}{row.mean.toFixed(1)}%
                          </TableCell>
                          <TableCell className="font-mono">
                            {row.median > 0 ? '+' : ''}{row.median.toFixed(1)}%
                          </TableCell>
                          <TableCell>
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
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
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
