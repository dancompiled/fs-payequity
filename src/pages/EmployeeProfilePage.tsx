import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RequirementsProfileCard } from '@/components/employee/RequirementsProfileCard';
import { ArrowLeft, User, Briefcase, TrendingUp, Calendar, Euro, Building2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock employee data with history
const mockEmployeeData: Record<string, {
  id: string;
  name: string;
  gender: string;
  email: string;
  position: string;
  jobFamily: string;
  jobLevel: string;
  department: string;
  startDate: string;
  manager: string;
  compensation: {
    baseSalary: number;
    allowances: number;
    bonuses: number;
    overtimePay: number;
    totalComp: number;
  };
  salaryHistory: { date: string; salary: number; event: string }[];
  jobHistory: { date: string; position: string; jobFamily: string; jobLevel: string; type: string }[];
}> = {
  'E001': {
    id: 'E001',
    name: 'Anna Schmidt',
    gender: 'female',
    email: 'anna.schmidt@company.de',
    position: 'Senior Developer',
    jobFamily: 'Engineering',
    jobLevel: 'Senior',
    department: 'IT',
    startDate: '2019-03-15',
    manager: 'Thomas Fischer',
    compensation: {
      baseSalary: 72000,
      allowances: 3000,
      bonuses: 8000,
      overtimePay: 2000,
      totalComp: 85000,
    },
    salaryHistory: [
      { date: '2019-03', salary: 55000, event: 'Einstieg' },
      { date: '2020-03', salary: 58000, event: 'Gehaltsanpassung' },
      { date: '2021-03', salary: 62000, event: 'Beförderung Mid-Level' },
      { date: '2022-03', salary: 68000, event: 'Gehaltsanpassung' },
      { date: '2023-03', salary: 72000, event: 'Beförderung Senior' },
      { date: '2024-03', salary: 75000, event: 'Gehaltsanpassung' },
    ],
    jobHistory: [
      { date: '2019-03-15', position: 'Junior Developer', jobFamily: 'Engineering', jobLevel: 'Junior', type: 'Einstieg' },
      { date: '2021-03-01', position: 'Developer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', type: 'Beförderung' },
      { date: '2023-03-01', position: 'Senior Developer', jobFamily: 'Engineering', jobLevel: 'Senior', type: 'Beförderung' },
    ],
  },
  'E002': {
    id: 'E002',
    name: 'Max Müller',
    gender: 'male',
    email: 'max.mueller@company.de',
    position: 'Developer',
    jobFamily: 'Engineering',
    jobLevel: 'Mid-Level',
    department: 'IT',
    startDate: '2021-06-01',
    manager: 'Thomas Fischer',
    compensation: {
      baseSalary: 58000,
      allowances: 2000,
      bonuses: 4000,
      overtimePay: 1000,
      totalComp: 65000,
    },
    salaryHistory: [
      { date: '2021-06', salary: 50000, event: 'Einstieg' },
      { date: '2022-06', salary: 54000, event: 'Gehaltsanpassung' },
      { date: '2023-06', salary: 58000, event: 'Gehaltsanpassung' },
    ],
    jobHistory: [
      { date: '2021-06-01', position: 'Junior Developer', jobFamily: 'Engineering', jobLevel: 'Junior', type: 'Einstieg' },
      { date: '2022-12-01', position: 'Developer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', type: 'Beförderung' },
    ],
  },
};

// Default employee for unknown IDs
const defaultEmployee = {
  id: 'E000',
  name: 'Unbekannter Mitarbeiter',
  gender: 'diverse',
  email: 'unknown@company.de',
  position: 'Position',
  jobFamily: 'Unknown',
  jobLevel: 'Unknown',
  department: 'Unknown',
  startDate: '2020-01-01',
  manager: 'Manager',
  compensation: {
    baseSalary: 50000,
    allowances: 2000,
    bonuses: 3000,
    overtimePay: 1000,
    totalComp: 56000,
  },
  salaryHistory: [
    { date: '2020-01', salary: 50000, event: 'Einstieg' },
  ],
  jobHistory: [
    { date: '2020-01-01', position: 'Position', jobFamily: 'Unknown', jobLevel: 'Unknown', type: 'Einstieg' },
  ],
};

export default function EmployeeProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const employee = mockEmployeeData[id || ''] || defaultEmployee;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('de-DE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Back Button */}
          <Button variant="ghost" size="sm" onClick={() => navigate('/employees')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zurück zur Übersicht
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
                      <p className="text-muted-foreground">{employee.email}</p>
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
                      <span className="text-sm">{employee.department}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Seit {formatDate(employee.startDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Manager: {employee.manager}</span>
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
                  Aktuelle Vergütung
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Grundgehalt</span>
                  <span className="font-mono font-medium">€{employee.compensation.baseSalary.toLocaleString('de-DE')}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Zulagen</span>
                  <span className="font-mono font-medium">€{employee.compensation.allowances.toLocaleString('de-DE')}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Boni</span>
                  <span className="font-mono font-medium">€{employee.compensation.bonuses.toLocaleString('de-DE')}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Überstunden</span>
                  <span className="font-mono font-medium">€{employee.compensation.overtimePay.toLocaleString('de-DE')}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="font-semibold">Gesamt</span>
                  <span className="font-mono text-lg font-bold text-primary">
                    €{employee.compensation.totalComp.toLocaleString('de-DE')}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* History Tabs */}
            <Card className="card-shadow lg:col-span-2">
              <CardHeader>
                <CardTitle>Historie</CardTitle>
                <CardDescription>Gehalts- und Karriereentwicklung</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="salary">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="salary">Gehaltsentwicklung</TabsTrigger>
                    <TabsTrigger value="career">Karriereverlauf</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="salary" className="space-y-4">
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={employee.salaryHistory}>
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
                            formatter={(value: number) => [`€${value.toLocaleString('de-DE')}`, 'Gehalt']}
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
                          <TableHead>Datum</TableHead>
                          <TableHead>Gehalt</TableHead>
                          <TableHead>Ereignis</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {[...employee.salaryHistory].reverse().map((entry, index) => (
                          <TableRow key={index} className={index % 2 === 1 ? 'bg-table-row-alt' : ''}>
                            <TableCell>{entry.date}</TableCell>
                            <TableCell className="font-mono">€{entry.salary.toLocaleString('de-DE')}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{entry.event}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TabsContent>
                  
                  <TabsContent value="career" className="space-y-4">
                    <div className="space-y-4">
                      {[...employee.jobHistory].reverse().map((entry, index) => (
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
                              {formatDate(entry.date)}
                            </p>
                          </div>
                          <TrendingUp className="h-5 w-5 text-success" />
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Job Classification */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Job-Klassifizierung</CardTitle>
              <CardDescription>Einordnung in die Jobarchitektur</CardDescription>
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
                  <p className="text-sm text-muted-foreground">Geschlecht</p>
                  <p className="text-lg font-semibold">
                    {employee.gender === 'male' ? 'Männlich' : employee.gender === 'female' ? 'Weiblich' : 'Divers'}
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
