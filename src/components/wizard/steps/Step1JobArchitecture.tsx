import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useWizard } from '@/contexts/WizardContext';
import { Plus, Pencil, Trash2, Building2, Layers } from 'lucide-react';
import { JobFamily, JobLevel } from '@/types/payequity';

export default function Step1JobArchitecture() {
  const { jobFamilies, setJobFamilies, employees } = useWizard();
  const [selectedFamily, setSelectedFamily] = useState<JobFamily | null>(null);
  const [newFamilyName, setNewFamilyName] = useState('');
  const [newLevelName, setNewLevelName] = useState('');
  const [isAddFamilyOpen, setIsAddFamilyOpen] = useState(false);
  const [isAddLevelOpen, setIsAddLevelOpen] = useState(false);

  const handleAddFamily = () => {
    if (newFamilyName.trim()) {
      const newFamily: JobFamily = {
        id: `fam-${Date.now()}`,
        name: newFamilyName.trim(),
        levels: [],
      };
      setJobFamilies([...jobFamilies, newFamily]);
      setNewFamilyName('');
      setIsAddFamilyOpen(false);
    }
  };

  const handleAddLevel = () => {
    if (selectedFamily && newLevelName.trim()) {
      const updatedFamilies = jobFamilies.map((fam) =>
        fam.id === selectedFamily.id
          ? {
              ...fam,
              levels: [
                ...fam.levels,
                { id: `lvl-${Date.now()}`, name: newLevelName.trim() },
              ],
            }
          : fam
      );
      setJobFamilies(updatedFamilies);
      setNewLevelName('');
      setIsAddLevelOpen(false);
    }
  };

  const handleDeleteFamily = (familyId: string) => {
    setJobFamilies(jobFamilies.filter((f) => f.id !== familyId));
    if (selectedFamily?.id === familyId) {
      setSelectedFamily(null);
    }
  };

  const handleDeleteLevel = (familyId: string, levelId: string) => {
    const updatedFamilies = jobFamilies.map((fam) =>
      fam.id === familyId
        ? { ...fam, levels: fam.levels.filter((l) => l.id !== levelId) }
        : fam
    );
    setJobFamilies(updatedFamilies);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          Schritt 1: Jobarchitektur
        </h2>
        <p className="mt-1 text-muted-foreground">
          Definieren Sie Job Families und Levels für Ihre Organisation
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Job Families */}
        <Card className="card-shadow">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Job Families
              </CardTitle>
              <Dialog open={isAddFamilyOpen} onOpenChange={setIsAddFamilyOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <Plus className="mr-1 h-4 w-4" />
                    Hinzufügen
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Neue Job Family</DialogTitle>
                    <DialogDescription>
                      Erstellen Sie eine neue Job Family für Ihre Organisation
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="familyName">Name</Label>
                      <Input
                        id="familyName"
                        value={newFamilyName}
                        onChange={(e) => setNewFamilyName(e.target.value)}
                        placeholder="z.B. Engineering, Finance"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddFamilyOpen(false)}>
                      Abbrechen
                    </Button>
                    <Button onClick={handleAddFamily}>Erstellen</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {jobFamilies.map((family) => (
              <div
                key={family.id}
                className={`flex items-center justify-between rounded-lg border p-3 cursor-pointer transition-colors ${
                  selectedFamily?.id === family.id
                    ? 'border-primary bg-accent'
                    : 'border-border hover:border-primary/50'
                }`}
                onClick={() => setSelectedFamily(family)}
              >
                <span className="font-medium">{family.name}</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground mr-2">
                    {family.levels.length} Levels
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFamily(family.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-danger" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Job Levels */}
        <Card className="card-shadow">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                Job Levels
              </CardTitle>
              <Dialog open={isAddLevelOpen} onOpenChange={setIsAddLevelOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!selectedFamily}
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    Hinzufügen
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Neues Level</DialogTitle>
                    <DialogDescription>
                      Erstellen Sie ein neues Level für {selectedFamily?.name}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="levelName">Name</Label>
                      <Input
                        id="levelName"
                        value={newLevelName}
                        onChange={(e) => setNewLevelName(e.target.value)}
                        placeholder="z.B. Junior, Senior, Lead"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddLevelOpen(false)}>
                      Abbrechen
                    </Button>
                    <Button onClick={handleAddLevel}>Erstellen</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <CardDescription>
              {selectedFamily
                ? `Levels für ${selectedFamily.name}`
                : 'Wählen Sie eine Job Family'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {selectedFamily ? (
              selectedFamily.levels.length > 0 ? (
                selectedFamily.levels.map((level) => (
                  <div
                    key={level.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <span className="font-medium">{level.name}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() =>
                        handleDeleteLevel(selectedFamily.id, level.id)
                      }
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-danger" />
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  Noch keine Levels definiert
                </p>
              )
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Wählen Sie eine Job Family aus
              </p>
            )}
          </CardContent>
        </Card>

        {/* Position Mapping */}
        <Card className="card-shadow lg:col-span-1">
          <CardHeader>
            <CardTitle>Positions-Mapping</CardTitle>
            <CardDescription>
              Ordnen Sie Positionen zu Job Families und Levels zu
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[400px] overflow-auto">
              {employees.length > 0 ? (
                [...new Set(employees.map((e) => e.position))].map((position) => (
                  <div key={position} className="space-y-2 rounded-lg border border-border p-3">
                    <span className="text-sm font-medium">{position}</span>
                    <div className="grid gap-2">
                      <Select defaultValue={employees.find((e) => e.position === position)?.jobFamily}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Job Family" />
                        </SelectTrigger>
                        <SelectContent>
                          {jobFamilies.map((fam) => (
                            <SelectItem key={fam.id} value={fam.name}>
                              {fam.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Select defaultValue={employees.find((e) => e.position === position)?.jobLevel}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Level" />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedFamily?.levels.map((lvl) => (
                            <SelectItem key={lvl.id} value={lvl.name}>
                              {lvl.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  Laden Sie zuerst Mitarbeiterdaten hoch
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
