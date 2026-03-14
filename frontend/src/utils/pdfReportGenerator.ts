import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import i18n from '@/i18n/i18n';
import { formatDate, formatCurrency } from '@/lib/formatters';

interface ReportData {
  period: string;
  sections: string[];
  companyName?: string;
}

interface ComparisonGroup {
  name: string;
  jobFamily: string;
  jobLevel: string;
  employees: number;
  maleCount: number;
  femaleCount: number;
  meanGpg: number;
  medianGpg: number;
  status: 'green' | 'yellow' | 'red';
}

// Mock data for report - in production this would come from context/API
const mockComparisonGroups: ComparisonGroup[] = [
  { name: 'Eng. Junior', jobFamily: 'Engineering', jobLevel: 'Junior', employees: 12, maleCount: 8, femaleCount: 4, meanGpg: 2.1, medianGpg: 1.8, status: 'green' },
  { name: 'Eng. Mid', jobFamily: 'Engineering', jobLevel: 'Mid-Level', employees: 18, maleCount: 12, femaleCount: 6, meanGpg: 4.8, medianGpg: 4.2, status: 'yellow' },
  { name: 'Eng. Senior', jobFamily: 'Engineering', jobLevel: 'Senior', employees: 22, maleCount: 16, femaleCount: 6, meanGpg: 7.2, medianGpg: 6.8, status: 'red' },
  { name: 'Eng. Lead', jobFamily: 'Engineering', jobLevel: 'Lead', employees: 8, maleCount: 6, femaleCount: 2, meanGpg: 3.5, medianGpg: 3.1, status: 'yellow' },
  { name: 'Sales Junior', jobFamily: 'Sales', jobLevel: 'Junior', employees: 6, maleCount: 3, femaleCount: 3, meanGpg: -1.2, medianGpg: -0.8, status: 'green' },
  { name: 'Sales Senior', jobFamily: 'Sales', jobLevel: 'Senior', employees: 7, maleCount: 5, femaleCount: 2, meanGpg: 5.8, medianGpg: 5.2, status: 'red' },
  { name: 'Sales Mgr', jobFamily: 'Sales', jobLevel: 'Manager', employees: 4, maleCount: 3, femaleCount: 1, meanGpg: 8.1, medianGpg: 7.5, status: 'red' },
  { name: 'HR Spec', jobFamily: 'HR', jobLevel: 'Specialist', employees: 5, maleCount: 1, femaleCount: 4, meanGpg: -2.3, medianGpg: -1.9, status: 'green' },
  { name: 'HR Mgr', jobFamily: 'HR', jobLevel: 'Manager', employees: 3, maleCount: 1, femaleCount: 2, meanGpg: 1.5, medianGpg: 1.2, status: 'green' },
];

export function generatePdfReport(data: ReportData): void {
  const t = i18n.t.bind(i18n);
  const locale = i18n.language;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = 20;

  const companyName = data.companyName || t('reports:pdf.companyDefault');
  const reportDate = formatDate(new Date(), locale);

  // Helper function to add new page if needed
  const checkNewPage = (requiredSpace: number) => {
    if (yPos + requiredSpace > doc.internal.pageSize.getHeight() - 30) {
      doc.addPage();
      yPos = 20;
    }
  };

  // Title
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(t('reports:pdf.title'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`${companyName} - ${t('reports:pdf.fiscalYear', { period: data.period })}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 8;

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(t('reports:pdf.createdAt', { date: reportDate }), pageWidth / 2, yPos, { align: 'center' });
  doc.setTextColor(0);
  yPos += 15;

  // Divider
  doc.setDrawColor(200);
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 10;

  // Summary Section
  if (data.sections.includes('summary')) {
    checkNewPage(60);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(t('reports:pdf.summaryTitle'), margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const totalEmployees = mockComparisonGroups.reduce((sum, g) => sum + g.employees, 0);
    const totalMale = mockComparisonGroups.reduce((sum, g) => sum + g.maleCount, 0);
    const totalFemale = mockComparisonGroups.reduce((sum, g) => sum + g.femaleCount, 0);
    const avgGpg = mockComparisonGroups.reduce((sum, g) => sum + g.meanGpg, 0) / mockComparisonGroups.length;
    const criticalGroups = mockComparisonGroups.filter(g => g.status === 'red').length;

    const summaryText = [
      t('reports:pdf.summaryIntro'),
      t('reports:pdf.forFiscalYear', { period: data.period }),
      ``,
      t('reports:pdf.overview'),
      `• ${t('reports:pdf.totalEmployees', { count: totalEmployees })}`,
      `• ${t('reports:pdf.maleEmployees', { count: totalMale, percent: ((totalMale / totalEmployees) * 100).toFixed(1) })}`,
      `• ${t('reports:pdf.femaleEmployees', { count: totalFemale, percent: ((totalFemale / totalEmployees) * 100).toFixed(1) })}`,
      `• ${t('reports:pdf.comparisonGroupCount', { count: mockComparisonGroups.length })}`,
      `• ${t('reports:pdf.avgGpg', { value: avgGpg.toFixed(1) })}`,
      `• ${t('reports:pdf.criticalGroups', { count: criticalGroups })}`,
    ];

    summaryText.forEach(line => {
      doc.text(line, margin, yPos);
      yPos += 5;
    });
    yPos += 10;
  }

  // GPG Analysis Section
  if (data.sections.includes('gpg_analysis')) {
    checkNewPage(80);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(t('reports:pdf.gpgTitle'), margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const gpgExplanation = [
      t('reports:pdf.gpgExplanation1'),
      t('reports:pdf.gpgExplanation2'),
      t('reports:pdf.gpgExplanation3'),
      '',
      t('reports:pdf.ratingScale'),
      `• ${t('reports:pdf.greenOk')}`,
      `• ${t('reports:pdf.yellowWarning')}`,
      `• ${t('reports:pdf.redCritical')}`,
    ];

    gpgExplanation.forEach(line => {
      doc.text(line, margin, yPos);
      yPos += 5;
    });
    yPos += 10;

    // Status summary table
    const statusCounts = {
      green: mockComparisonGroups.filter(g => g.status === 'green').length,
      yellow: mockComparisonGroups.filter(g => g.status === 'yellow').length,
      red: mockComparisonGroups.filter(g => g.status === 'red').length,
    };

    autoTable(doc, {
      startY: yPos,
      head: [[t('reports:pdf.statusHeader'), t('reports:pdf.groupCount'), t('reports:pdf.share')]],
      body: [
        [t('reports:pdf.okLabel'), statusCounts.green.toString(), `${((statusCounts.green / mockComparisonGroups.length) * 100).toFixed(0)}%`],
        [t('reports:pdf.warningLabel'), statusCounts.yellow.toString(), `${((statusCounts.yellow / mockComparisonGroups.length) * 100).toFixed(0)}%`],
        [t('reports:pdf.criticalLabel'), statusCounts.red.toString(), `${((statusCounts.red / mockComparisonGroups.length) * 100).toFixed(0)}%`],
      ],
      margin: { left: margin },
      styles: { fontSize: 9 },
      headStyles: { fillColor: [59, 130, 246] },
    });

    yPos = (doc as any).lastAutoTable.finalY + 15;
  }

  // Comparison Groups Section
  if (data.sections.includes('comparison_groups')) {
    checkNewPage(100);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(t('reports:pdf.compGroupsTitle'), margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(t('reports:pdf.compGroupsDesc'), margin, yPos);
    yPos += 8;

    const tableData = mockComparisonGroups.map(g => [
      g.name,
      g.employees.toString(),
      `${g.maleCount}/${g.femaleCount}`,
      `${g.meanGpg > 0 ? '+' : ''}${g.meanGpg.toFixed(1)}%`,
      `${g.medianGpg > 0 ? '+' : ''}${g.medianGpg.toFixed(1)}%`,
      g.status === 'green'
        ? t('reports:pdf.statusOk')
        : g.status === 'yellow'
          ? t('reports:pdf.statusWarning')
          : t('reports:pdf.statusCritical'),
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [[
        t('reports:pdf.groupHeader'),
        t('reports:pdf.empHeader'),
        t('reports:pdf.mfHeader'),
        'Mean GPG',
        'Median GPG',
        'Status',
      ]],
      body: tableData,
      margin: { left: margin },
      styles: { fontSize: 8 },
      headStyles: { fillColor: [59, 130, 246] },
      columnStyles: {
        3: { halign: 'right' },
        4: { halign: 'right' },
      },
      didParseCell: (cellData: any) => {
        if (cellData.section === 'body' && cellData.column.index === 5) {
          const value = cellData.cell.raw;
          if (value === t('reports:pdf.statusCritical')) {
            cellData.cell.styles.textColor = [220, 38, 38];
            cellData.cell.styles.fontStyle = 'bold';
          } else if (value === t('reports:pdf.statusWarning')) {
            cellData.cell.styles.textColor = [234, 179, 8];
          } else {
            cellData.cell.styles.textColor = [34, 197, 94];
          }
        }
      },
    });

    yPos = (doc as any).lastAutoTable.finalY + 15;
  }

  // Methodology Section
  if (data.sections.includes('methodology')) {
    checkNewPage(80);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(t('reports:pdf.methodologyTitle'), margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const methodologyText = [
      t('reports:pdf.methodologyContent.calcBasis'),
      '',
      `• ${t('reports:pdf.methodologyContent.meanGpg')}`,
      `  ${t('reports:pdf.methodologyContent.meanGpgCont')}`,
      '',
      `• ${t('reports:pdf.methodologyContent.medianGpg')}`,
      `  ${t('reports:pdf.methodologyContent.medianGpgCont')}`,
      '',
      `• ${t('reports:pdf.methodologyContent.compGroups')}`,
      `  ${t('reports:pdf.methodologyContent.compGroupsCont')}`,
      '',
      `• ${t('reports:pdf.methodologyContent.compComponents')}`,
      `  ${t('reports:pdf.methodologyContent.compComponentsCont')}`,
      '',
      t('reports:pdf.methodologyContent.legalBasis'),
      `• ${t('reports:pdf.methodologyContent.euDirective')}`,
      `• ${t('reports:pdf.methodologyContent.article9')}`,
      `• ${t('reports:pdf.methodologyContent.article10')}`,
    ];

    methodologyText.forEach(line => {
      checkNewPage(6);
      doc.text(line, margin, yPos);
      yPos += 5;
    });
  }

  // Footer on all pages
  const totalPages = doc.internal.pages.length - 1;
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      t('reports:pdf.footer', { page: i, total: totalPages, period: data.period }),
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  // Download
  doc.save(`GPG_Report_${data.period}_${new Date().toISOString().split('T')[0]}.pdf`);
}
