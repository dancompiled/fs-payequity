import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWizard } from '@/contexts/WizardContext';
import { JobProfile } from '@/types/payequity';
import { ClipboardList } from 'lucide-react';

const scaleOptions = ['1', '2', '3', '4', '5'];

const initialProfiles: JobProfile[] = [
  { id: '1', jobFamily: 'Engineering', jobLevel: 'Junior', skills: 2, effort: 2, responsibility: 1, workingConditions: 2 },
  { id: '2', jobFamily: 'Engineering', jobLevel: 'Mid-Level', skills: 3, effort: 3, responsibility: 2, workingConditions: 2 },
  { id: '3', jobFamily: 'Engineering', jobLevel: 'Senior', skills: 4, effort: 3, responsibility: 3, workingConditions: 2 },
  { id: '4', jobFamily: 'Engineering', jobLevel: 'Lead', skills: 5, effort: 4, responsibility: 4, workingConditions: 3 },
  { id: '5', jobFamily: 'Sales', jobLevel: 'Junior', skills: 2, effort: 2, responsibility: 2, workingConditions: 3 },
  { id: '6', jobFamily: 'Sales', jobLevel: 'Senior', skills: 3, effort: 3, responsibility: 3, workingConditions: 4 },
  { id: '7', jobFamily: 'Sales', jobLevel: 'Manager', skills: 4, effort: 4, responsibility: 4, workingConditions: 4 },
  { id: '8', jobFamily: 'HR', jobLevel: 'Specialist', skills: 3, effort: 2, responsibility: 2, workingConditions: 2 },
  { id: '9', jobFamily: 'HR', jobLevel: 'Manager', skills: 4, effort: 3, responsibility: 4, workingConditions: 2 },
];

export default function Step5JobProfiles() {
  const { jobProfiles, setJobProfiles } = useWizard();
  const [profiles, setProfiles] = useState<JobProfile[]>(
    jobProfiles.length > 0 ? jobProfiles : initialProfiles
  );

  const handleProfileChange = (
    profileId: string,
    field: 'skills' | 'effort' | 'responsibility' | 'workingConditions',
    value: string
  ) => {
    const updatedProfiles = profiles.map((profile) =>
      profile.id === profileId
        ? { ...profile, [field]: parseInt(value) }
        : profile
    );
    setProfiles(updatedProfiles);
    setJobProfiles(updatedProfiles);
  };

  const getScoreColor = (score: number) => {
    if (score <= 2) return 'bg-success/20 text-success';
    if (score <= 3) return 'bg-warning/20 text-warning';
    return 'bg-primary/20 text-primary';
  };

  const getTotalScore = (profile: JobProfile) => {
    return profile.skills + profile.effort + profile.responsibility + profile.workingConditions;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          Schritt 5: Anforderungsprofile pro Job Level
        </h2>
        <p className="mt-1 text-muted-foreground">
          Bewerten Sie jedes Job Level nach den vier Dimensionen (Skala 1-5)
        </p>
      </div>

      <Card className="card-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            Anforderungsprofile
          </CardTitle>
          <CardDescription>
            Klicken Sie auf eine Zelle, um den Wert zu ändern
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 bg-card z-10">Job Family</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead className="text-center">Kompetenzen</TableHead>
                  <TableHead className="text-center">Belastung</TableHead>
                  <TableHead className="text-center">Verantwortung</TableHead>
                  <TableHead className="text-center">Arbeitsbedingungen</TableHead>
                  <TableHead className="text-center">Gesamt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {profiles.map((profile, index) => (
                  <TableRow
                    key={profile.id}
                    className={index % 2 === 1 ? 'bg-table-row-alt' : ''}
                  >
                    <TableCell className="sticky left-0 bg-inherit font-medium z-10">
                      {profile.jobFamily}
                    </TableCell>
                    <TableCell>{profile.jobLevel}</TableCell>
                    <TableCell className="text-center">
                      <Select
                        value={profile.skills.toString()}
                        onValueChange={(value) =>
                          handleProfileChange(profile.id, 'skills', value)
                        }
                      >
                        <SelectTrigger className={`w-16 mx-auto ${getScoreColor(profile.skills)}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {scaleOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-center">
                      <Select
                        value={profile.effort.toString()}
                        onValueChange={(value) =>
                          handleProfileChange(profile.id, 'effort', value)
                        }
                      >
                        <SelectTrigger className={`w-16 mx-auto ${getScoreColor(profile.effort)}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {scaleOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-center">
                      <Select
                        value={profile.responsibility.toString()}
                        onValueChange={(value) =>
                          handleProfileChange(profile.id, 'responsibility', value)
                        }
                      >
                        <SelectTrigger className={`w-16 mx-auto ${getScoreColor(profile.responsibility)}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {scaleOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-center">
                      <Select
                        value={profile.workingConditions.toString()}
                        onValueChange={(value) =>
                          handleProfileChange(profile.id, 'workingConditions', value)
                        }
                      >
                        <SelectTrigger className={`w-16 mx-auto ${getScoreColor(profile.workingConditions)}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {scaleOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-bold text-primary mx-auto">
                        {getTotalScore(profile)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-4 w-4 rounded-full bg-success/20" />
              <span className="text-sm text-muted-foreground">Stufe 1-2: Geringe Anforderungen</span>
            </div>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-4 w-4 rounded-full bg-warning/20" />
              <span className="text-sm text-muted-foreground">Stufe 3: Mittlere Anforderungen</span>
            </div>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-4 w-4 rounded-full bg-primary/20" />
              <span className="text-sm text-muted-foreground">Stufe 4-5: Hohe Anforderungen</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
