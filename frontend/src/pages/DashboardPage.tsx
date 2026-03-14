import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFormatting } from '@/hooks/useFormatting';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ActionsPanel } from '@/components/dashboard/ActionsPanel';
import { useComparisonGroups, useComputeComparisonGroups } from '@/hooks/useComparisonGroups';
import { useJobFamilies } from '@/hooks/useJobFamilies';
import { useEmployees } from '@/hooks/useEmployees';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import {
  AlertTriangle, TrendingDown, TrendingUp, FileText, Filter,
  ChevronDown, ChevronUp, Users, Building2, ClipboardList, Upload, ChevronRight, ArrowUpDown, Loader2
} from 'lucide-react';

type ChartRow = {
  name: string;
  jobFamily: string;
  jobLevel: string;
  mean: number;
  median: number;
  employees: number;
};

type SortField = 'name' | 'employees' | 'mean' | 'median' | 'status';
type SortDirection = 'asc' | 'desc';

const getStatus = (gpg: number): 'green' | 'yellow' | 'red' => {
  const absGpg = Math.abs(gpg);
  if (absGpg < 3) return 'green';
  if (absGpg < 5) return 'yellow';
  return 'red';
};

export default function DashboardPage() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { formatCurrency } = useFormatting();
  const { data: apiGroups, isLoading: groupsLoading } = useComparisonGroups();
  const { data: apiFamilies } = useJobFamilies();
  const { data: apiEmployees } = useEmployees();
  const computeMutation = useComputeComparisonGroups();
  const navigate = useNavigate();
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('2025');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [selectedBarIndex, setSelectedBarIndex] = useState<number | null>(null);

  // Map API comparison groups to chart data
  const chartData: ChartRow[] = useMemo(() => {
    if (!apiGroups) return [];
    return apiGroups.map(g => ({
      name: `${g.job_family} ${g.job_level}`.substring(0, 16),
      jobFamily: g.job_family,
      jobLevel: g.job_level,
      mean: parseFloat(g.mean_gpg),
      median: g.median_gpg ? parseFloat(g.median_gpg) : 0,
      employees: g.male_count + g.female_count + g.diverse_count,
    }));
  }, [apiGroups]);

  const jobFamilies = apiFamilies?.map(f => ({ id: f.id, name: f.name, levels: f.job_levels.map(l => ({ id: l.id, name: l.name })) })) || [];
  const employeeCount = apiEmployees?.length || 0;

  // Filter data based on selected filters
  const filteredData = useMemo(() => {
    return chartData.filter((row) => {
      const matchesFamily = selectedFamily === 'all' || row.jobFamily === selectedFamily;
      const matchesLevel = selectedLevel === 'all' || row.jobLevel.toLowerCase().includes(selectedLevel.toLowerCase());
      return matchesFamily && matchesLevel;
    });
  }, [chartData, selectedFamily, selectedLevel]);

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

  const handleBarClick = (_data: any, index: number) => {
    setSelectedBarIndex(index);
    const item = filteredData[index];
    if (item) {
      navigate(`/employees?family=${encodeURIComponent(item.jobFamily)}&level=${encodeURIComponent(item.jobLevel)}`);
    }
  };

  const handleStatusClick = (_status: 'green' | 'yellow' | 'red') => {
    const tableSection = document.getElementById('comparison-table');
    if (tableSection) {
      tableSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAlertGroupClick = (group: ChartRow) => {
    navigate(`/employees?family=${encodeURIComponent(group.jobFamily)}&level=${encodeURIComponent(group.jobLevel)}`);
  };

  const handleRowClick = (row: ChartRow) => {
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
      title: t('quickActions.employees'),
      description: t('quickActions.employeesDesc'),
      icon: Users,
      count: employeeCount,
      path: '/employees',
      color: 'text-primary',
    },
    {
      title: t('quickActions.jobArchitecture'),
      description: t('quickActions.jobArchitectureDesc'),
      icon: Building2,
      count: jobFamilies.length,
      path: '/job-architecture',
      color: 'text-secondary',
    },
    {
      title: t('quickActions.reports'),
      description: t('quickActions.reportsDesc'),
      icon: ClipboardList,
      count: undefined,
      path: '/reports',
      color: 'text-warning',
    },
    {
      title: t('quickActions.dataSetup'),
      description: t('quickActions.dataSetupDesc'),
      icon: Upload,
      path: '/wizard',
      color: 'text-muted-foreground',
    },
  ];

  // Available job families for filter
  const availableFamilies = useMemo(() => {
    return [...new Set(chartData.map((r) => r.jobFamily))];
  }, [chartData]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Page Title */}
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t('title')}</h1>
            <p className="mt-1 text-muted-foreground">
              {t('subtitle')}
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
                  <span className="text-sm font-medium">{t('common:filter.label')}</span>
                </div>
                <Select value={selectedFamily} onValueChange={setSelectedFamily}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Job Family" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('common:filter.allFamilies')}</SelectItem>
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
                    <SelectItem value="all">{t('common:filter.allLevels')}</SelectItem>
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
                    {t('common:filter.reset')}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Loading State */}
          {groupsLoading && (
            <Card className="card-shadow">
              <CardContent className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-3 text-muted-foreground">{t('loading')}</span>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {!groupsLoading && chartData.length === 0 && (
            <Card className="card-shadow">
              <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
                <AlertTriangle className="h-12 w-12 text-warning" />
                <div className="text-center">
                  <h3 className="text-lg font-semibold">{t('empty.title')}</h3>
                  <p className="text-muted-foreground mt-1">
                    {t('empty.description')}
                  </p>
                </div>
                <Button
                  onClick={() => computeMutation.mutate(selectedPeriod)}
                  disabled={computeMutation.isPending}
                >
                  {computeMutation.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t('empty.computing')}</>
                  ) : (
                    t('empty.compute')
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Alert Panel */}
          {!groupsLoading && alertGroups.length > 0 && (
            <Card className="card-shadow border-danger/30 bg-danger/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-danger">
                  <AlertTriangle className="h-5 w-5" />
                  {t('alerts.title')}
                </CardTitle>
                <CardDescription>
                  {t('alerts.description')}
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
                          {t('alerts.employees', { count: group.employees })}
                        </p>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <div>
                          <p className="text-xl font-bold text-danger">
                            {group.mean > 0 ? '+' : ''}{group.mean.toFixed(1)}%
                          </p>
                          <StatusBadge status="red" label={t('common:status.critical')} />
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
          {!groupsLoading && filteredData.length > 0 && (
            <ActionsPanel
              criticalGroups={alertGroups.map(g => ({
                name: g.name,
                jobFamily: g.jobFamily,
                jobLevel: g.jobLevel,
                gpg: g.mean,
                employees: g.employees,
              }))}
            />
          )}

          {/* Charts */}
          {!groupsLoading && filteredData.length > 0 && (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>{t('chart.title')}</CardTitle>
                  <CardDescription>
                    {t('chart.description')}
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
                          labelFormatter={(label) => t('chart.clickDetails', { label })}
                        />
                        <Legend />
                        <Bar
                          dataKey="mean"
                          name={t('chart.meanGpg')}
                          fill="hsl(211, 100%, 50%)"
                          radius={[4, 4, 0, 0]}
                          className="cursor-pointer"
                        >
                          {filteredData.map((_entry, index) => (
                            <Cell
                              key={`mean-${index}`}
                              fill={selectedBarIndex === index ? 'hsl(211, 100%, 40%)' : 'hsl(211, 100%, 50%)'}
                            />
                          ))}
                        </Bar>
                        <Bar
                          dataKey="median"
                          name={t('chart.medianGpg')}
                          fill="hsl(134, 61%, 41%)"
                          radius={[4, 4, 0, 0]}
                          className="cursor-pointer"
                        >
                          {filteredData.map((_entry, index) => (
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
                  <CardTitle>{t('statusOverview.title')}</CardTitle>
                  <CardDescription>
                    {t('statusOverview.description')}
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
                          <span className="font-medium">{t('statusOverview.okLabel')}</span>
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
                          <span className="font-medium">{t('statusOverview.warningLabel')}</span>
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
                          <span className="font-medium">{t('statusOverview.criticalLabel')}</span>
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
          )}

          {/* Detailed Table */}
          {!groupsLoading && filteredData.length > 0 && (
            <Card className="card-shadow" id="comparison-table">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{t('table.title')}</CardTitle>
                    <CardDescription>
                      {t('table.description')}
                    </CardDescription>
                  </div>
                  <Button onClick={() => navigate('/reports')}>
                    <FileText className="mr-2 h-4 w-4" />
                    {t('table.generateReport')}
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
                          {t('table.employees')}
                        </span>
                      </SortableHeader>
                      <SortableHeader field="mean">Mean GPG</SortableHeader>
                      <SortableHeader field="median">Median GPG</SortableHeader>
                      <SortableHeader field="status">Status</SortableHeader>
                      <TableHead className="text-center">{t('table.trend')}</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          {t('table.noData')}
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
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
