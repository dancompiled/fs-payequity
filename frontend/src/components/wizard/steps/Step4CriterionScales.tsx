import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain, Dumbbell, Shield, Factory, Info } from 'lucide-react';
import { defaultCriteriaDimensions, CriteriaDimension, dimensionColors } from '@/types/criteria';

export default function Step4CriterionScales() {
  const { t } = useTranslation('wizard');
  const [dimensions, setDimensions] = useState<CriteriaDimension[]>(defaultCriteriaDimensions);
  const [activeTab, setActiveTab] = useState<string>('skills');

  const handleLevelDescriptionChange = (dimensionId: string, level: number, description: string) => {
    setDimensions((prev) =>
      prev.map((dim) =>
        dim.id === dimensionId
          ? {
              ...dim,
              levels: dim.levels.map((l) =>
                l.level === level ? { ...l, description } : l
              ),
            }
          : dim
      )
    );
  };

  const handleLevelTitleChange = (dimensionId: string, level: number, title: string) => {
    setDimensions((prev) =>
      prev.map((dim) =>
        dim.id === dimensionId
          ? {
              ...dim,
              levels: dim.levels.map((l) =>
                l.level === level ? { ...l, title } : l
              ),
            }
          : dim
      )
    );
  };

  const handleDimensionDescriptionChange = (dimensionId: string, description: string) => {
    setDimensions((prev) =>
      prev.map((dim) =>
        dim.id === dimensionId ? { ...dim, description } : dim
      )
    );
  };

  const getDimensionIcon = (id: string) => {
    switch (id) {
      case 'skills': return <Brain className="h-5 w-5" />;
      case 'effort': return <Dumbbell className="h-5 w-5" />;
      case 'responsibility': return <Shield className="h-5 w-5" />;
      case 'workingConditions': return <Factory className="h-5 w-5" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          {t('step2.title')}
        </h2>
        <p className="mt-1 text-muted-foreground">
          {t('step2.subtitle')}
        </p>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">{t('step2.scaleNote')}</p>
            <p>
              {t('step2.scaleNoteDesc')}
            </p>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          {dimensions.map((dim) => {
            const colors = dimensionColors[dim.id];
            return (
              <TabsTrigger key={dim.id} value={dim.id} className="flex items-center gap-2">
                <span className={colors.text}>{getDimensionIcon(dim.id)}</span>
                <span className="hidden sm:inline">{dim.name}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {dimensions.map((dimension) => {
          const colors = dimensionColors[dimension.id];
          return (
            <TabsContent key={dimension.id} value={dimension.id}>
              <Card className="card-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${colors.bg}`}>
                      <span className={colors.text}>{getDimensionIcon(dimension.id)}</span>
                    </div>
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        {dimension.name}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {t('step2.customizeDesc')}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Dimension Definition */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('step2.definitionLabel')}</label>
                    <Textarea
                      value={dimension.description}
                      onChange={(e) => handleDimensionDescriptionChange(dimension.id, e.target.value)}
                      rows={2}
                      className="resize-none"
                    />
                  </div>

                  {/* Level Scale */}
                  <div className="space-y-4">
                    <label className="text-sm font-medium">{t('step2.levelScale')}</label>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-20">{t('step2.levelHeader')}</TableHead>
                          <TableHead className="w-1/4">{t('step2.titleHeader')}</TableHead>
                          <TableHead>{t('step2.descriptionHeader')}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dimension.levels.map((level, index) => (
                          <TableRow
                            key={level.level}
                            className={index % 2 === 1 ? 'bg-muted/30' : ''}
                          >
                            <TableCell>
                              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${colors.bg} font-semibold ${colors.text}`}>
                                {level.level}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Input
                                value={level.title}
                                onChange={(e) =>
                                  handleLevelTitleChange(dimension.id, level.level, e.target.value)
                                }
                                className="border-transparent hover:border-border focus:border-primary"
                              />
                            </TableCell>
                            <TableCell>
                              <Textarea
                                value={level.description}
                                onChange={(e) =>
                                  handleLevelDescriptionChange(dimension.id, level.level, e.target.value)
                                }
                                rows={2}
                                className="border-transparent hover:border-border focus:border-primary resize-none text-sm"
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
