import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatting } from '@/hooks/useFormatting';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { useWizard } from '@/contexts/WizardContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AlertTriangle, TrendingDown, TrendingUp, FileText, Filter, ChevronDown, Users } from 'lucide-react';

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

export default function Step6Dashboard() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { formatPercent } = useFormatting();
  const { comparisonGroups, jobFamilies } = useWizard();
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('2025');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          {t('dashboard:step6.title')}
        </h2>
        <p className="mt-1 text-muted-foreground">
          {t('dashboard:step6.subtitle')}
        </p>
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
                <SelectValue placeholder={t('dashboard:filters.jobFamily')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('common:filter.allFamilies')}</SelectItem>
                {jobFamilies.map((fam) => (
                  <SelectItem key={fam.id} value={fam.id}>
                    {fam.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder={t('dashboard:filters.level')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('common:filter.allLevels')}</SelectItem>
                <SelectItem value="junior">{t('dashboard:filters.junior')}</SelectItem>
                <SelectItem value="mid">{t('dashboard:filters.midLevel')}</SelectItem>
                <SelectItem value="senior">{t('dashboard:filters.senior')}</SelectItem>
                <SelectItem value="lead">{t('dashboard:filters.leadManager')}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder={t('common:filter.period')} />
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
              {t('dashboard:alerts.title')}
            </CardTitle>
            <CardDescription>
              {t('dashboard:alerts.description')}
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
                      {t('dashboard:alerts.employees', { count: group.employees })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-danger">+{formatPercent(group.gpg, 1)}</p>
                    <StatusBadge status="red" label={t('common:status.critical')} />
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
            <CardTitle>{t('dashboard:chart.title')}</CardTitle>
            <CardDescription>{t('dashboard:chart.description')}</CardDescription>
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
                    tickFormatter={(value) => formatPercent(value, 1)}
                    className="fill-muted-foreground"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [formatPercent(value, 1), '']}
                  />
                  <Legend />
                  <Bar dataKey="mean" name={t('dashboard:chart.meanGpg')} fill="hsl(211, 100%, 50%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="median" name={t('dashboard:chart.medianGpg')} fill="hsl(134, 61%, 41%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader>
            <CardTitle>{t('dashboard:statusOverview.title')}</CardTitle>
            <CardDescription>{t('dashboard:statusOverview.description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 rounded-full bg-success" />
                    <span className="font-medium">{t('dashboard:statusOverview.okLabel')}</span>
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
                    <span className="font-medium">{t('dashboard:statusOverview.warningLabel')}</span>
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
                    <span className="font-medium">{t('dashboard:statusOverview.criticalLabel')}</span>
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
              <CardTitle>{t('dashboard:table.title')}</CardTitle>
              <CardDescription>{t('dashboard:table.description')}</CardDescription>
            </div>
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" />
              {t('dashboard:table.generateReport')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('dashboard:filters.jobFamily')}</TableHead>
                <TableHead>{t('dashboard:filters.level')}</TableHead>
                <TableHead className="text-center">{t('dashboard:table.employees')}</TableHead>
                <TableHead className="text-center">{t('dashboard:chart.meanGpg')}</TableHead>
                <TableHead className="text-center">{t('dashboard:chart.medianGpg')}</TableHead>
                <TableHead className="text-center">{t('dashboard:table.status')}</TableHead>
                <TableHead className="text-center">{t('dashboard:table.trend')}</TableHead>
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
                      {row.mean > 0 ? '+' : ''}{formatPercent(row.mean, 1)}
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      {row.median > 0 ? '+' : ''}{formatPercent(row.median, 1)}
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
  );
}
