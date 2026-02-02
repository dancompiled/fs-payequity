import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Employee } from '@/types/payequity';
import { calculateComparisonGroups, ComparisonGroupData } from '@/data/employeeData';

interface ReportData {
  period: string;
  sections: string[];
  companyName?: string;
  employees?: Employee[];
}

export function generatePdfReport(data: ReportData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = 20;

  const companyName = data.companyName || 'Ihr Unternehmen';
  const reportDate = new Date().toLocaleDateString('de-DE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Calculate comparison groups from employees if provided
  const comparisonGroups: ComparisonGroupData[] = data.employees 
    ? calculateComparisonGroups(data.employees)
    : [];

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
  doc.text('Gender Pay Gap Report', pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`${companyName} - Geschäftsjahr ${data.period}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 8;

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Erstellt am: ${reportDate}`, pageWidth / 2, yPos, { align: 'center' });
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
    doc.text('1. Zusammenfassung', margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    const employees = data.employees || [];
    const totalEmployees = employees.length;
    const totalMale = employees.filter(e => e.gender === 'male').length;
    const totalFemale = employees.filter(e => e.gender === 'female').length;
    const avgGpg = comparisonGroups.length > 0 
      ? comparisonGroups.reduce((sum, g) => sum + g.meanGpg, 0) / comparisonGroups.length 
      : 0;
    const criticalGroups = comparisonGroups.filter(g => g.status === 'red').length;
    
    const summaryText = [
      `Dieser Bericht analysiert den Gender Pay Gap gemäß der EU Pay Transparency Directive`,
      `für das Geschäftsjahr ${data.period}.`,
      ``,
      `Überblick:`,
      `• Gesamtanzahl Mitarbeiter: ${totalEmployees}`,
      `• Männliche Mitarbeiter: ${totalMale} (${totalEmployees > 0 ? ((totalMale/totalEmployees)*100).toFixed(1) : 0}%)`,
      `• Weibliche Mitarbeiter: ${totalFemale} (${totalEmployees > 0 ? ((totalFemale/totalEmployees)*100).toFixed(1) : 0}%)`,
      `• Anzahl Vergleichsgruppen: ${comparisonGroups.length}`,
      `• Durchschnittlicher GPG (Mean): ${avgGpg.toFixed(1)}%`,
      `• Kritische Abweichungen (>5%): ${criticalGroups} Gruppen`,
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
    doc.text('2. Gender Pay Gap Analyse', margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const gpgExplanation = [
      'Der Gender Pay Gap (GPG) misst die Differenz zwischen dem durchschnittlichen',
      'Bruttostundenlohn von Männern und Frauen. Ein positiver Wert bedeutet, dass',
      'Männer im Durchschnitt mehr verdienen.',
      '',
      'Bewertungsskala:',
      '• Grün (OK): GPG < 3% - Keine Maßnahmen erforderlich',
      '• Gelb (Warnung): GPG 3-5% - Monitoring empfohlen',
      '• Rot (Kritisch): GPG > 5% - Analyse und Maßnahmen gemäß Art. 10 erforderlich',
    ];

    gpgExplanation.forEach(line => {
      doc.text(line, margin, yPos);
      yPos += 5;
    });
    yPos += 10;

    // Status summary table
    const statusCounts = {
      green: comparisonGroups.filter(g => g.status === 'green').length,
      yellow: comparisonGroups.filter(g => g.status === 'yellow').length,
      red: comparisonGroups.filter(g => g.status === 'red').length,
    };

    const totalGroups = comparisonGroups.length || 1;

    autoTable(doc, {
      startY: yPos,
      head: [['Status', 'Anzahl Gruppen', 'Anteil']],
      body: [
        ['OK (< 3%)', statusCounts.green.toString(), `${((statusCounts.green / totalGroups) * 100).toFixed(0)}%`],
        ['Warnung (3-5%)', statusCounts.yellow.toString(), `${((statusCounts.yellow / totalGroups) * 100).toFixed(0)}%`],
        ['Kritisch (> 5%)', statusCounts.red.toString(), `${((statusCounts.red / totalGroups) * 100).toFixed(0)}%`],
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
    doc.text('3. Vergleichsgruppen', margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Detaillierte Aufschlüsselung des GPG nach Job Family und Level:', margin, yPos);
    yPos += 8;

    const tableData = comparisonGroups.map(g => [
      g.name,
      g.employees.toString(),
      `${g.maleCount}/${g.femaleCount}`,
      `${g.meanGpg > 0 ? '+' : ''}${g.meanGpg.toFixed(1)}%`,
      `${g.medianGpg > 0 ? '+' : ''}${g.medianGpg.toFixed(1)}%`,
      g.status === 'green' ? 'OK' : g.status === 'yellow' ? 'Warnung' : 'Kritisch',
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [['Gruppe', 'MA', 'M/W', 'Mean GPG', 'Median GPG', 'Status']],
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
          if (value === 'Kritisch') {
            cellData.cell.styles.textColor = [220, 38, 38];
            cellData.cell.styles.fontStyle = 'bold';
          } else if (value === 'Warnung') {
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
    doc.text('4. Methodik', margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const methodologyText = [
      'Berechnungsgrundlagen:',
      '',
      '• Mean GPG: Differenz der durchschnittlichen Vergütung zwischen Männern',
      '  und Frauen, geteilt durch die durchschnittliche männliche Vergütung.',
      '',
      '• Median GPG: Differenz der Median-Vergütung zwischen Männern und Frauen,',
      '  geteilt durch den Median der männlichen Vergütung.',
      '',
      '• Vergleichsgruppen: Gebildet nach Job Family und Job Level gemäß der',
      '  geschlechtsneutralen Arbeitsbewertung nach Art. 4 der EU-Richtlinie.',
      '',
      '• Vergütungskomponenten: Grundgehalt, Zulagen, Boni und Überstundenvergütung',
      '  wurden in die Gesamtvergütung einbezogen.',
      '',
      'Rechtliche Grundlage:',
      '• EU Pay Transparency Directive 2023/970',
      '• Artikel 9: Berichtspflichten für Arbeitgeber',
      '• Artikel 10: Gemeinsame Entgeltbewertung bei Abweichungen > 5%',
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
      `Seite ${i} von ${totalPages} | Gender Pay Gap Report ${data.period} | Vertraulich`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  // Download
  doc.save(`GPG_Report_${data.period}_${new Date().toISOString().split('T')[0]}.pdf`);
}
