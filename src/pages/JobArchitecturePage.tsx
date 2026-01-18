import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useWizard } from '@/contexts/WizardContext';
import { ArrowLeft, Building2, Users, Layers, Edit, ChevronRight } from 'lucide-react';

// Mock employee counts per level
const employeeCounts: Record<string, Record<string, { male: number; female: number; diverse: number }>> = {
  'Engineering': {
    'Junior': { male: 8, female: 6, diverse: 0 },
    'Mid-Level': { male: 12, female: 8, diverse: 1 },
    'Senior': { male: 15, female: 7, diverse: 0 },
    'Lead': { male: 4, female: 2, diverse: 0 },
  },
  'Sales': {
    'Junior': { male: 5, female: 7, diverse: 0 },
    'Senior': { male: 4, female: 3, diverse: 0 },
    'Manager': { male: 2, female: 2, diverse: 0 },
  },
  'HR': {
    'Specialist': { male: 2, female: 5, diverse: 1 },
    'Manager': { male: 1, female: 2, diverse: 0 },
  },
};

export default function JobArchitecturePage() {
  const navigate = useNavigate();
  const { jobFamilies } = useWizard();

  const getTotalEmployees = (familyName: string) => {
    const family = employeeCounts[familyName];
    if (!family) return 0;
    return Object.values(family).reduce((sum, level) => sum + level.male + level.female + level.diverse, 0);
  };

  const getLevelEmployees = (familyName: string, levelName: string) => {
    const count = employeeCounts[familyName]?.[levelName];
    if (!count) return { total: 0, male: 0, female: 0, diverse: 0 };
    return { ...count, total: count.male + count.female + count.diverse };
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Back Button */}
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Dashboard
          </Button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Jobarchitektur</h1>
              <p className="mt-1 text-muted-foreground">
                Übersicht der Job Families, Levels und Positionen
              </p>
            </div>
            <Button onClick={() => navigate('/wizard')}>
              <Edit className="mr-2 h-4 w-4" />
              Architektur bearbeiten
            </Button>
          </div>

          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Job Families</p>
                  <p className="text-2xl font-bold">{jobFamilies.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary/10">
                  <Layers className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Job Levels</p>
                  <p className="text-2xl font-bold">
                    {jobFamilies.reduce((sum, fam) => sum + fam.levels.length, 0)}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-warning/10">
                  <Users className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vergleichsgruppen</p>
                  <p className="text-2xl font-bold">
                    {jobFamilies.reduce((sum, fam) => sum + fam.levels.length, 0)}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Job Families Accordion */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Job Families & Levels</CardTitle>
              <CardDescription>Klicken Sie auf eine Familie für Details</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="w-full">
                {jobFamilies.map((family) => (
                  <AccordionItem key={family.id} value={family.id}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex flex-1 items-center justify-between pr-4">
                        <div className="flex items-center gap-3">
                          <Building2 className="h-5 w-5 text-primary" />
                          <span className="text-lg font-semibold">{family.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant="outline">
                            {family.levels.length} Levels
                          </Badge>
                          <Badge variant="secondary">
                            <Users className="mr-1 h-3 w-3" />
                            {getTotalEmployees(family.name)} MA
                          </Badge>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Level</TableHead>
                            <TableHead className="text-center">Mitarbeiter gesamt</TableHead>
                            <TableHead className="text-center">Männlich</TableHead>
                            <TableHead className="text-center">Weiblich</TableHead>
                            <TableHead className="text-center">Divers</TableHead>
                            <TableHead />
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {family.levels.map((level, index) => {
                            const counts = getLevelEmployees(family.name, level.name);
                            return (
                              <TableRow 
                                key={level.id}
                                className={`cursor-pointer hover:bg-accent ${
                                  index % 2 === 1 ? 'bg-table-row-alt' : ''
                                }`}
                                onClick={() => navigate(`/employees?family=${family.name}&level=${level.name}`)}
                              >
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <Layers className="h-4 w-4 text-muted-foreground" />
                                    <span className="font-medium">{level.name}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-center font-mono">
                                  {counts.total}
                                </TableCell>
                                <TableCell className="text-center font-mono">
                                  {counts.male}
                                </TableCell>
                                <TableCell className="text-center font-mono">
                                  {counts.female}
                                </TableCell>
                                <TableCell className="text-center font-mono">
                                  {counts.diverse}
                                </TableCell>
                                <TableCell>
                                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>

          {/* Overview Table */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Vergleichsgruppen-Übersicht</CardTitle>
              <CardDescription>Alle Kombinationen von Job Family und Level</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job Family</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead className="text-center">Gesamt</TableHead>
                    <TableHead className="text-center">M</TableHead>
                    <TableHead className="text-center">W</TableHead>
                    <TableHead className="text-center">D</TableHead>
                    <TableHead className="text-center">Geschlechterverhältnis</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobFamilies.flatMap((family) =>
                    family.levels.map((level, levelIndex) => {
                      const counts = getLevelEmployees(family.name, level.name);
                      const ratio = counts.total > 0 
                        ? Math.round((counts.female / counts.total) * 100) 
                        : 0;
                      return (
                        <TableRow 
                          key={`${family.id}-${level.id}`}
                          className={levelIndex % 2 === 1 ? 'bg-table-row-alt' : ''}
                        >
                          <TableCell className="font-medium">{family.name}</TableCell>
                          <TableCell>{level.name}</TableCell>
                          <TableCell className="text-center font-mono">{counts.total}</TableCell>
                          <TableCell className="text-center font-mono">{counts.male}</TableCell>
                          <TableCell className="text-center font-mono">{counts.female}</TableCell>
                          <TableCell className="text-center font-mono">{counts.diverse}</TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-2">
                              <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                                <div 
                                  className="h-full bg-primary" 
                                  style={{ width: `${ratio}%` }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground">{ratio}% W</span>
                            </div>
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
