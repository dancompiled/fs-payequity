import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useWizard } from '@/contexts/WizardContext';
import { Search, Users, ArrowLeft, ChevronRight, Filter } from 'lucide-react';

// Mock employee data with extended information
const mockEmployees = [
  { id: 'E001', name: 'Anna Schmidt', gender: 'female', position: 'Senior Developer', jobFamily: 'Engineering', jobLevel: 'Senior', department: 'IT', totalComp: 85000, startDate: '2019-03-15' },
  { id: 'E002', name: 'Max Müller', gender: 'male', position: 'Developer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', department: 'IT', totalComp: 65000, startDate: '2021-06-01' },
  { id: 'E003', name: 'Lisa Weber', gender: 'female', position: 'Sales Manager', jobFamily: 'Sales', jobLevel: 'Manager', department: 'Sales', totalComp: 92000, startDate: '2018-01-10' },
  { id: 'E004', name: 'Thomas Fischer', gender: 'male', position: 'Lead Developer', jobFamily: 'Engineering', jobLevel: 'Lead', department: 'IT', totalComp: 105000, startDate: '2016-09-20' },
  { id: 'E005', name: 'Julia Bauer', gender: 'female', position: 'HR Specialist', jobFamily: 'HR', jobLevel: 'Specialist', department: 'HR', totalComp: 55000, startDate: '2022-02-28' },
  { id: 'E006', name: 'Michael Wagner', gender: 'male', position: 'Senior Sales', jobFamily: 'Sales', jobLevel: 'Senior', department: 'Sales', totalComp: 78000, startDate: '2020-04-15' },
  { id: 'E007', name: 'Sarah Koch', gender: 'female', position: 'Junior Developer', jobFamily: 'Engineering', jobLevel: 'Junior', department: 'IT', totalComp: 48000, startDate: '2023-08-01' },
  { id: 'E008', name: 'Daniel Hoffmann', gender: 'male', position: 'HR Manager', jobFamily: 'HR', jobLevel: 'Manager', department: 'HR', totalComp: 75000, startDate: '2017-11-05' },
  { id: 'E009', name: 'Laura Schulz', gender: 'female', position: 'Developer', jobFamily: 'Engineering', jobLevel: 'Mid-Level', department: 'IT', totalComp: 62000, startDate: '2021-09-12' },
  { id: 'E010', name: 'Markus Becker', gender: 'male', position: 'Junior Sales', jobFamily: 'Sales', jobLevel: 'Junior', department: 'Sales', totalComp: 45000, startDate: '2024-01-15' },
];

export default function EmployeesPage() {
  const navigate = useNavigate();
  const { jobFamilies } = useWizard();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [selectedGender, setSelectedGender] = useState<string>('all');

  const filteredEmployees = mockEmployees.filter((emp) => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFamily = selectedFamily === 'all' || emp.jobFamily === selectedFamily;
    const matchesGender = selectedGender === 'all' || emp.gender === selectedGender;
    return matchesSearch && matchesFamily && matchesGender;
  });

  const genderStats = {
    male: mockEmployees.filter(e => e.gender === 'male').length,
    female: mockEmployees.filter(e => e.gender === 'female').length,
    diverse: mockEmployees.filter(e => e.gender === 'diverse').length,
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Back Button & Title */}
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Mitarbeiter-Übersicht</h1>
              <p className="mt-1 text-muted-foreground">
                {mockEmployees.length} Mitarbeiter in der Datenbank
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-sm">
                <Users className="mr-1 h-3 w-3" />
                {genderStats.male} männlich
              </Badge>
              <Badge variant="outline" className="text-sm">
                <Users className="mr-1 h-3 w-3" />
                {genderStats.female} weiblich
              </Badge>
            </div>
          </div>

          {/* Filters */}
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Filter:</span>
                </div>
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Name, ID oder Position suchen..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedFamily} onValueChange={setSelectedFamily}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Job Family" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Families</SelectItem>
                    {jobFamilies.map((fam) => (
                      <SelectItem key={fam.id} value={fam.name}>
                        {fam.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedGender} onValueChange={setSelectedGender}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Geschlecht" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle</SelectItem>
                    <SelectItem value="male">Männlich</SelectItem>
                    <SelectItem value="female">Weiblich</SelectItem>
                    <SelectItem value="diverse">Divers</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Employee Table */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Mitarbeiterliste</CardTitle>
              <CardDescription>Klicken Sie auf einen Mitarbeiter für Details</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Geschlecht</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Job Family</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Abteilung</TableHead>
                    <TableHead className="text-right">Gesamtvergütung</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((emp, index) => (
                    <TableRow
                      key={emp.id}
                      className={`cursor-pointer hover:bg-accent ${
                        index % 2 === 1 ? 'bg-table-row-alt' : ''
                      }`}
                      onClick={() => navigate(`/employees/${emp.id}`)}
                    >
                      <TableCell className="font-mono text-sm">{emp.id}</TableCell>
                      <TableCell className="font-medium">{emp.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {emp.gender === 'male' ? 'M' : emp.gender === 'female' ? 'W' : 'D'}
                        </Badge>
                      </TableCell>
                      <TableCell>{emp.position}</TableCell>
                      <TableCell>{emp.jobFamily}</TableCell>
                      <TableCell>{emp.jobLevel}</TableCell>
                      <TableCell>{emp.department}</TableCell>
                      <TableCell className="text-right font-mono">
                        €{emp.totalComp.toLocaleString('de-DE')}
                      </TableCell>
                      <TableCell>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredEmployees.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                  Keine Mitarbeiter gefunden
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
