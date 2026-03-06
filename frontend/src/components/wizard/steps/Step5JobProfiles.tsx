import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useWizard } from '@/contexts/WizardContext';
import { Brain, Dumbbell, Shield, Factory, ClipboardList, ChevronRight, Info, Target } from 'lucide-react';

interface SubCriterionValue {
  subCriterionId: string;
  subCriterionName: string;
  value: number | null; // 1-5
}

interface DimensionValues {
  dimensionId: string;
  dimensionName: string;
  icon: React.ReactNode;
  subCriteria: SubCriterionValue[];
  average: number;
}

interface ProfileData {
  id: string;
  jobFamily: string;
  jobLevel: string;
  dimensions: DimensionValues[];
  totalAverage: number;
}

const levelLabels = [
  'Elementar',
  'Grundlegend', 
  'Vertieft',
  'Komplex',
  'Übergreifend'
];

// Generate mock profile data
const generateInitialProfiles = (): ProfileData[] => {
  const profiles: ProfileData[] = [];
  const families = [
    { name: 'Engineering', levels: ['Junior', 'Mid-Level', 'Senior', 'Lead'] },
    { name: 'Sales', levels: ['Junior', 'Senior', 'Manager'] },
    { name: 'HR', levels: ['Specialist', 'Manager'] },
  ];

  families.forEach((family) => {
    family.levels.forEach((level, levelIndex) => {
      const baseValue = Math.min(levelIndex + 2, 5);
      
      profiles.push({
        id: `${family.name}-${level}`,
        jobFamily: family.name,
        jobLevel: level,
        dimensions: [
          {
            dimensionId: 'skills',
            dimensionName: 'Kompetenzen',
            icon: <Brain className="h-4 w-4" />,
            subCriteria: [
              { subCriterionId: 's1', subCriterionName: 'Fachliche Qualifikation', value: Math.min(baseValue, 5) },
              { subCriterionId: 's2', subCriterionName: 'Berufserfahrung', value: Math.min(baseValue, 5) },
              { subCriterionId: 's3', subCriterionName: 'Sprachkenntnisse', value: Math.max(baseValue - 1, 1) },
              { subCriterionId: 's4', subCriterionName: 'IT-Kenntnisse', value: family.name === 'Engineering' ? Math.min(baseValue + 1, 5) : baseValue - 1 },
            ],
            average: 0,
          },
          {
            dimensionId: 'effort',
            dimensionName: 'Belastung',
            icon: <Dumbbell className="h-4 w-4" />,
            subCriteria: [
              { subCriterionId: 'e1', subCriterionName: 'Physische Belastung', value: family.name === 'Sales' ? 3 : 2 },
              { subCriterionId: 'e2', subCriterionName: 'Psychische Belastung', value: Math.min(baseValue, 5) },
              { subCriterionId: 'e3', subCriterionName: 'Arbeitsintensität', value: Math.min(baseValue, 5) },
            ],
            average: 0,
          },
          {
            dimensionId: 'responsibility',
            dimensionName: 'Verantwortung',
            icon: <Shield className="h-4 w-4" />,
            subCriteria: [
              { subCriterionId: 'r1', subCriterionName: 'Personalverantwortung', value: level.includes('Manager') || level === 'Lead' ? 4 : levelIndex + 1 },
              { subCriterionId: 'r2', subCriterionName: 'Budgetverantwortung', value: level.includes('Manager') ? 4 : Math.max(levelIndex, 1) },
              { subCriterionId: 'r3', subCriterionName: 'Strategische Verantwortung', value: level === 'Lead' || level.includes('Manager') ? 4 : null },
              { subCriterionId: 'r4', subCriterionName: 'Kundenverantwortung', value: family.name === 'Sales' ? Math.min(baseValue, 5) : null },
            ],
            average: 0,
          },
          {
            dimensionId: 'workingConditions',
            dimensionName: 'Arbeitsbedingungen',
            icon: <Factory className="h-4 w-4" />,
            subCriteria: [
              { subCriterionId: 'w1', subCriterionName: 'Arbeitsumgebung', value: 2 },
              { subCriterionId: 'w2', subCriterionName: 'Arbeitszeiten', value: level.includes('Manager') || level === 'Lead' ? 3 : 2 },
              { subCriterionId: 'w3', subCriterionName: 'Reisetätigkeit', value: family.name === 'Sales' ? 4 : null },
            ],
            average: 0,
          },
        ],
        totalAverage: 0,
      });
    });
  });

  // Calculate averages
  return profiles.map(profile => {
    const dimensionsWithAverages = profile.dimensions.map(dim => {
      const validValues = dim.subCriteria.filter(sc => sc.value !== null).map(sc => sc.value as number);
      const avg = validValues.length > 0 ? validValues.reduce((a, b) => a + b, 0) / validValues.length : 0;
      return { ...dim, average: Math.round(avg * 10) / 10 };
    });
    
    const totalAvg = dimensionsWithAverages.reduce((sum, dim) => sum + dim.average, 0) / dimensionsWithAverages.length;
    
    return {
      ...profile,
      dimensions: dimensionsWithAverages,
      totalAverage: Math.round(totalAvg * 10) / 10,
    };
  });
};

const getDimensionColor = (dimensionId: string) => {
  switch (dimensionId) {
    case 'skills': return { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' };
    case 'effort': return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' };
    case 'responsibility': return { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200' };
    case 'workingConditions': return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200' };
    default: return { bg: 'bg-muted', text: 'text-foreground', border: 'border-border' };
  }
};

export default function Step5JobProfiles() {
  const { jobFamilies } = useWizard();
  const [profiles, setProfiles] = useState<ProfileData[]>(generateInitialProfiles());
  const [selectedFamily, setSelectedFamily] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);

  const handleSubCriterionValueChange = (
    profileId: string,
    dimensionId: string,
    subCriterionId: string,
    value: string
  ) => {
    setProfiles(prev => prev.map(profile => {
      if (profile.id !== profileId) return profile;
      
      const updatedDimensions = profile.dimensions.map(dim => {
        if (dim.dimensionId !== dimensionId) return dim;
        
        const updatedSubCriteria = dim.subCriteria.map(sc => 
          sc.subCriterionId === subCriterionId 
            ? { ...sc, value: value ? parseInt(value) : null }
            : sc
        );
        
        const validValues = updatedSubCriteria.filter(sc => sc.value !== null).map(sc => sc.value as number);
        const avg = validValues.length > 0 ? validValues.reduce((a, b) => a + b, 0) / validValues.length : 0;
        
        return { ...dim, subCriteria: updatedSubCriteria, average: Math.round(avg * 10) / 10 };
      });
      
      const totalAvg = updatedDimensions.reduce((sum, dim) => sum + dim.average, 0) / updatedDimensions.length;
      
      return { ...profile, dimensions: updatedDimensions, totalAverage: Math.round(totalAvg * 10) / 10 };
    }));
  };

  const getValueColor = (value: number | null) => {
    if (value === null) return 'bg-muted text-muted-foreground';
    if (value <= 2) return 'bg-emerald-100 text-emerald-700';
    if (value <= 3) return 'bg-amber-100 text-amber-700';
    return 'bg-rose-100 text-rose-700';
  };

  const uniqueFamilies = [...new Set(profiles.map(p => p.jobFamily))];
  const filteredProfiles = selectedFamily 
    ? profiles.filter(p => p.jobFamily === selectedFamily)
    : profiles;

  const activeProfile = selectedProfile 
    ? profiles.find(p => p.id === selectedProfile)
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          Schritt 4: Anforderungsprofile
        </h2>
        <p className="mt-1 text-muted-foreground">
          Bewerten Sie jedes Job Level auf Unterkriterien-Ebene (1-5). Der Durchschnitt pro Dimension wird automatisch berechnet.
        </p>
      </div>

      {/* Info Box */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Bewertung auf Unterkriterien-Ebene</p>
            <p>
              Vergeben Sie für jedes <strong>Unterkriterium</strong> einen Erwartungswert von 1-5. 
              Der Durchschnitt aller Unterkriterien ergibt automatisch die Bewertung pro Dimension.
              Grau markierte Felder sind für diese Position nicht relevant (basierend auf dem Scope).
            </p>
          </div>
        </div>
      </div>

      {/* Family Filter */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium">Job Family:</span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={selectedFamily === null ? 'default' : 'outline'}
            onClick={() => setSelectedFamily(null)}
          >
            Alle
          </Button>
          {uniqueFamilies.map(family => (
            <Button
              key={family}
              size="sm"
              variant={selectedFamily === family ? 'default' : 'outline'}
              onClick={() => setSelectedFamily(family)}
            >
              {family}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile List */}
        <Card className="lg:col-span-1 card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="h-5 w-5 text-primary" />
              Profile
            </CardTitle>
            <CardDescription>
              Wählen Sie ein Profil zur Bearbeitung
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {filteredProfiles.map((profile) => (
                <button
                  key={profile.id}
                  onClick={() => setSelectedProfile(profile.id)}
                  className={`w-full px-4 py-3 text-left hover:bg-muted/50 transition-colors flex items-center justify-between ${
                    selectedProfile === profile.id ? 'bg-primary/5 border-l-2 border-l-primary' : ''
                  }`}
                >
                  <div>
                    <p className="font-medium">{profile.jobFamily}</p>
                    <p className="text-sm text-muted-foreground">{profile.jobLevel}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger>
                          <Badge variant="secondary" className="gap-1">
                            <Target className="h-3 w-3" />
                            Ø {profile.totalAverage}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent>Durchschnitt aller Dimensionen</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Profile Detail */}
        <Card className="lg:col-span-2 card-shadow">
          <CardHeader>
            <CardTitle>
              {activeProfile ? (
                <span>{activeProfile.jobFamily} - {activeProfile.jobLevel}</span>
              ) : (
                <span className="text-muted-foreground">Profil auswählen</span>
              )}
            </CardTitle>
            {activeProfile && (
              <CardDescription>
                Bewerten Sie jedes Unterkriterium mit einem Wert von 1-5
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {activeProfile ? (
              <Accordion type="multiple" defaultValue={['skills', 'effort', 'responsibility', 'workingConditions']} className="space-y-3">
                {activeProfile.dimensions.map((dimension) => {
                  const colors = getDimensionColor(dimension.dimensionId);
                  
                  return (
                    <AccordionItem 
                      key={dimension.dimensionId} 
                      value={dimension.dimensionId}
                      className={`rounded-lg border ${colors.border} overflow-hidden`}
                    >
                      <AccordionTrigger className={`px-4 py-3 hover:no-underline ${colors.bg}`}>
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-3">
                            <span className={colors.text}>{dimension.icon}</span>
                            <span className="font-medium">{dimension.dimensionName}</span>
                          </div>
                          <Badge className={`${colors.bg} ${colors.text} border ${colors.border}`}>
                            Ø {dimension.average}
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4 pt-2">
                        <div className="space-y-3">
                          {dimension.subCriteria.map((subCriterion) => (
                            <div 
                              key={subCriterion.subCriterionId}
                              className="flex items-center justify-between gap-4 py-2 border-b border-border/50 last:border-0"
                            >
                              <div className="flex-1">
                                <p className="text-sm font-medium">{subCriterion.subCriterionName}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="flex gap-1">
                                  {[1, 2, 3, 4, 5].map((val) => (
                                    <TooltipProvider key={val}>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Button
                                            size="sm"
                                            variant={subCriterion.value === val ? 'default' : 'outline'}
                                            className={`w-8 h-8 p-0 ${subCriterion.value === val ? '' : 'hover:bg-muted'}`}
                                            onClick={() => handleSubCriterionValueChange(
                                              activeProfile.id,
                                              dimension.dimensionId,
                                              subCriterion.subCriterionId,
                                              val.toString()
                                            )}
                                          >
                                            {val}
                                          </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>{levelLabels[val - 1]}</TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  ))}
                                </div>
                                {subCriterion.value && (
                                  <span className="text-xs text-muted-foreground w-20">
                                    {levelLabels[subCriterion.value - 1]}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ClipboardList className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  Wählen Sie ein Profil aus der Liste aus, um die Unterkriterien zu bewerten
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Legend */}
      <div className="grid gap-4 md:grid-cols-5">
        {levelLabels.map((label, idx) => (
          <Card key={idx} className="card-shadow">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                  {idx + 1}
                </div>
                <span className="text-sm">{label}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
