import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatting } from '@/hooks/useFormatting';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { 
  CriteriaDimension, DimensionEvaluation, FullRequirementsProfile, dimensionColors 
} from '@/types/criteria';
import { 
  Download, Mail, Copy, FileText, Brain, Dumbbell, Shield, Factory, 
  CheckCircle2, Send, ExternalLink 
} from 'lucide-react';

interface ProfileExportShareProps {
  jobFamily: string;
  jobLevel: string;
  description?: string;
  dimensions: CriteriaDimension[];
  evaluations: DimensionEvaluation[];
}

const DimensionIcon = ({ dimensionId }: { dimensionId: string }) => {
  switch (dimensionId) {
    case 'skills': return <Brain className="h-4 w-4" />;
    case 'effort': return <Dumbbell className="h-4 w-4" />;
    case 'responsibility': return <Shield className="h-4 w-4" />;
    case 'workingConditions': return <Factory className="h-4 w-4" />;
    default: return null;
  }
};

export function ProfileExportShare({ 
  jobFamily, 
  jobLevel, 
  description,
  dimensions, 
  evaluations
}: ProfileExportShareProps) {
  const { t } = useTranslation('jobArchitecture');
  const { formatDate } = useFormatting();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [managerEmail, setManagerEmail] = useState('');
  const [shareMessage, setShareMessage] = useState(
    t('export.description')
  );
  const [isSending, setIsSending] = useState(false);

  const generateTextContent = (): string => {
    let content = `${t('export.exportHeader', { family: jobFamily, level: jobLevel })}\n`;
    content += `==================\n\n`;
    content += `${jobFamily} - ${jobLevel}\n`;
    if (description) {
      content += `${description}\n`;
    }
    content += `${formatDate(new Date())}\n\n`;

    dimensions.forEach(dim => {
      const dimEval = evaluations.find(e => e.dimensionId === dim.id);
      content += `\n${dim.name.toUpperCase()}\n`;
      content += `${'─'.repeat(40)}\n`;
      content += `${dim.description}\n\n`;

      dim.subCriteria.forEach(sc => {
        const scEval = dimEval?.subCriteriaEvaluations.find(e => e.subCriterionId === sc.id);
        const value = scEval?.value || 0;
        const level = dim.levels.find(l => l.level === value);
        
        content += `• ${sc.name} ${sc.isLegal ? `[${t('common:legal')}]` : `[${t('common:optional')}]`}\n`;
        content += `  ${sc.description}\n`;
        if (value > 0 && level) {
          content += `  ${t('export.subCriterion', { name: level.title, value })}\n`;
          content += `  ${level.description}\n`;
        } else {
          content += `  ${t('export.incomplete')}\n`;
        }
        content += `\n`;
      });
    });

    // Summary
    const totalScore = evaluations.reduce((sum, e) => sum + e.averageScore, 0);
    content += `\n${t('export.completionStatus')}\n`;
    content += `${'─'.repeat(40)}\n`;
    dimensions.forEach(dim => {
      const dimEval = evaluations.find(e => e.dimensionId === dim.id);
      content += `${t('export.dimension', { name: dim.name, avg: dimEval?.averageScore.toFixed(1) || '0' })}\n`;
    });
    content += `\n${(totalScore / 4).toFixed(1)}/5\n`;

    return content;
  };

  const handleDownload = () => {
    const content = generateTextContent();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = t('export.downloadFilename', { family: jobFamily, level: jobLevel });
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: t('export.download'),
      description: t('export.downloadFilename', { family: jobFamily, level: jobLevel }),
    });
  };

  const handleCopyToClipboard = async () => {
    const content = generateTextContent();
    await navigator.clipboard.writeText(content);
    
    toast({
      title: t('export.copied'),
      description: t('export.copy'),
    });
  };

  const handleSendToManager = async () => {
    if (!managerEmail.trim()) {
      toast({
        title: t('export.emailPlaceholder'),
        description: t('export.emailPlaceholder'),
        variant: 'destructive',
      });
      return;
    }

    setIsSending(true);
    
    // Simulate sending - in production this would call an API
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsSending(false);
    setIsShareOpen(false);
    setManagerEmail('');
    
    toast({
      title: t('export.sent'),
      description: managerEmail,
    });
  };

  const getCompletionPercent = (): number => {
    let total = 0;
    let completed = 0;
    
    dimensions.forEach(dim => {
      const legalCriteria = dim.subCriteria.filter(sc => sc.isLegal);
      total += legalCriteria.length;
      
      const dimEval = evaluations.find(e => e.dimensionId === dim.id);
      legalCriteria.forEach(sc => {
        if (dimEval?.subCriteriaEvaluations.find(e => e.subCriterionId === sc.id && e.value > 0)) {
          completed++;
        }
      });
    });
    
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  const completionPercent = getCompletionPercent();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={handleDownload}>
          <Download className="mr-2 h-4 w-4" />
          {t('common:actions.download')}
        </Button>
        <Button variant="outline" size="sm" onClick={handleCopyToClipboard}>
          <Copy className="mr-2 h-4 w-4" />
          {t('export.copy')}
        </Button>
        <Button size="sm" onClick={() => setIsShareOpen(true)}>
          <Mail className="mr-2 h-4 w-4" />
          {t('export.email')}
        </Button>
      </div>
      
      {completionPercent < 100 && (
        <p className="text-xs text-warning flex items-center gap-1">
          <span className="font-medium">{completionPercent}%</span> {t('export.completionStatus')}
        </p>
      )}

      {/* Share Dialog */}
      <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              {t('export.email')}
            </DialogTitle>
            <DialogDescription>
              {t('export.description')}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <Card className="bg-muted/50">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <FileText className="h-10 w-10 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{jobFamily} - {jobLevel}</p>
                    <p className="text-sm text-muted-foreground">{description || t('common:noData')}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {dimensions.map(dim => {
                        const colors = dimensionColors[dim.id];
                        const dimEval = evaluations.find(e => e.dimensionId === dim.id);
                        return (
                          <Badge key={dim.id} variant="outline" className={`${colors.bg} ${colors.text} border-0`}>
                            <DimensionIcon dimensionId={dim.id} />
                            <span className="ml-1">{dimEval?.averageScore.toFixed(1) || '0'}</span>
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <Label>{t('export.emailPlaceholder')}</Label>
              <Input
                type="email"
                value={managerEmail}
                onChange={(e) => setManagerEmail(e.target.value)}
                placeholder={t('export.emailPlaceholder')}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('common:optional')}</Label>
              <Textarea
                value={shareMessage}
                onChange={(e) => setShareMessage(e.target.value)}
                rows={4}
              />
            </div>

            <div className="rounded-lg bg-primary/5 border border-primary/20 p-3">
              <p className="text-sm text-muted-foreground">
                {t('profiles.infoText')}
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsShareOpen(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button onClick={handleSendToManager} disabled={isSending}>
              {isSending ? (
                <>{t('common:loading')}</>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  {t('export.send')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
