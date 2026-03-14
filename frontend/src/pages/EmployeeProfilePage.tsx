import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFormatting } from '@/hooks/useFormatting';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RequirementsProfileCard } from '@/components/employee/RequirementsProfileCard';
import { useEmployee } from '@/hooks/useEmployees';
import { ArrowLeft, User, Briefcase, TrendingUp, Calendar, Euro, Building2, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function EmployeeProfilePage() {
  const { t } = useTranslation(['employees', 'common']);
  const { formatDate, formatCurrency } = useFormatting();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: apiEmployee, isLoading, isError } = useEmployee(id || '');

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <span className="ml-3 text-muted-foreground">{t('profile.loading')}</span>
        </main>
        <Footer />
      </div>
    );
  }

  if (isError || !apiEmployee) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="text-lg text-muted-foreground">{t('profile.notFound')}</p>
          <Button variant="outline" onClick={() => navigate('/employees')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('profile.backToList')}
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  // Map API data to display format
  const employee = {
    id: apiEmployee.employee_code,
    name: apiEmployee.employee_code,
    gender: apiEmployee.gender,
    email: '',
    position: apiEmployee.position,
    jobFamily: apiEmployee.job_family || t('profile.notAssigned'),
    jobLevel: apiEmployee.job_level || t('profile.notAssigned'),
    department: apiEmployee.department || '',
    startDate: apiEmployee.hire_date || '',
    manager: apiEmployee.manager || t('profile.noManager'),
    compensation: {
      baseSalary: Number(apiEmployee.base_salary),
      allowances: Number(apiEmployee.allowances),
      bonuses: Number(apiEmployee.bonuses),
      overtimePay: Number(apiEmployee.overtime_pay),
      totalComp: Number(apiEmployee.total_compensation),
    },
  };

  // Map salary histories (blueprint fields: effective_date, base_salary, total_compensation, change_reason)
  const salaryHistory = (apiEmployee.salary_histories || []).map((h: any) => ({
    date: h.effective_date?.substring(0, 7) || '',
    salary: Number(h.total_compensation || h.base_salary || 0),
    event: h.change_reason || t('profile.change'),
  }));

  // Map job histories (blueprint fields: position, start_date, end_date, job_family, job_level)
  const jobHistory = (apiEmployee.job_histories || []).map((h: any) => ({
    date: h.start_date || '',
    position: h.position || '',
    jobFamily: h.job_family || '',
    jobLevel: h.job_level || '',
    type: h.end_date ? t('profile.transfer') : t('profile.current'),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Back Button */}
          <Button variant="ghost" size="sm" onClick={() => navigate('/employees')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('profile.backToList')}
          </Button>

          {/* Employee Header Card */}
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start gap-6">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-10 w-10 text-primary" />
                </div>
                <div className="flex-1 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-2xl font-bold text-foreground">{employee.name}</h1>
                      <p className="text-muted-foreground">{employee.position}</p>
                    </div>
                    <Badge variant="outline" className="text-sm">
                      ID: {employee.id}
                    </Badge>
                  </div>
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{employee.position}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{employee.department || t('profile.noDepartment')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{employee.startDate ? t('profile.since', { date: formatDate(employee.startDate) }) : t('profile.noStartDate')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{t('profile.managerLabel', { name: employee.manager })}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Current Compensation */}
            <Card className="card-shadow lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Euro className="h-5 w-5" />
                  {t('profile.currentCompensation')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">{t('common:compensation.baseSalary')}</span>
                  <span className="font-mono font-medium">{formatCurrency(employee.compensation.baseSalary)}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">{t('common:compensation.allowances')}</span>
                  <span className="font-mono font-medium">{formatCurrency(employee.compensation.allowances)}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">{t('common:compensation.bonuses')}</span>
                  <span className="font-mono font-medium">{formatCurrency(employee.compensation.bonuses)}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">{t('common:compensation.overtime')}</span>
                  <span className="font-mono font-medium">{formatCurrency(employee.compensation.overtimePay)}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="font-semibold">{t('common:compensation.total')}</span>
                  <span className="font-mono text-lg font-bold text-primary">
                    {formatCurrency(employee.compensation.totalComp)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* History Tabs */}
            <Card className="card-shadow lg:col-span-2">
              <CardHeader>
                <CardTitle>{t('profile.history')}</CardTitle>
                <CardDescription>{t('profile.historyDescription')}</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="salary">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="salary">{t('profile.salaryHistory')}</TabsTrigger>
                    <TabsTrigger value="career">{t('profile.careerHistory')}</TabsTrigger>
                  </TabsList>

                  <TabsContent value="salary" className="space-y-4">
                    {salaryHistory.length > 0 ? (
                      <>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={salaryHistory}>
                              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                              <XAxis dataKey="date" tick={{ fontSize: 12 }} className="fill-muted-foreground" />
                              <YAxis
                                tick={{ fontSize: 12 }}
                                tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
                                className="fill-muted-foreground"
                              />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: 'hsl(var(--card))',
                                  border: '1px solid hsl(var(--border))',
                                  borderRadius: '8px',
                                }}
                                formatter={(value: number) => [formatCurrency(value), t('profile.salary')]}
                              />
                              <Line
                                type="monotone"
                                dataKey="salary"
                                stroke="hsl(211, 100%, 50%)"
                                strokeWidth={2}
                                dot={{ fill: 'hsl(211, 100%, 50%)' }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>{t('profile.date')}</TableHead>
                              <TableHead>{t('profile.salary')}</TableHead>
                              <TableHead>{t('profile.event')}</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {[...salaryHistory].reverse().map((entry, index) => (
                              <TableRow key={index} className={index % 2 === 1 ? 'bg-table-row-alt' : ''}>
                                <TableCell>{entry.date}</TableCell>
                                <TableCell className="font-mono">{formatCurrency(entry.salary)}</TableCell>
                                <TableCell>
                                  <Badge variant="outline">{entry.event}</Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </>
                    ) : (
                      <div className="py-8 text-center text-muted-foreground">
                        {t('profile.noSalaryHistory')}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="career" className="space-y-4">
                    {jobHistory.length > 0 ? (
                      <div className="space-y-4">
                        {[...jobHistory].reverse().map((entry, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-4 border-l-2 border-primary pl-4"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{entry.position}</span>
                                <Badge variant="secondary">{entry.type}</Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {entry.jobFamily} • {entry.jobLevel}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {entry.date ? formatDate(entry.date) : ''}
                              </p>
                            </div>
                            <TrendingUp className="h-5 w-5 text-success" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-8 text-center text-muted-foreground">
                        {t('profile.noCareerHistory')}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Job Classification */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>{t('profile.jobClassification')}</CardTitle>
              <CardDescription>{t('profile.classificationDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Job Family</p>
                  <p className="text-lg font-semibold">{employee.jobFamily}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Job Level</p>
                  <p className="text-lg font-semibold">{employee.jobLevel}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{t('profile.genderLabel')}</p>
                  <p className="text-lg font-semibold">
                    {employee.gender === 'male' ? t('common:gender.male') : employee.gender === 'female' ? t('common:gender.female') : t('common:gender.diverse')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Requirements Profile */}
          <RequirementsProfileCard jobFamily={employee.jobFamily} jobLevel={employee.jobLevel} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
