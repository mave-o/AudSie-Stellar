import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  category: string;
  channel: string;
  txHash: string;
  verified: boolean;
}

export async function generateAuditReportPDF(
  merchantName: string,
  publicKey: string,
  transactions: Transaction[]
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  let yPosition = margin;

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Audsie Verified Audit Report', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 15;

  // Header info
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Merchant: ${merchantName}`, margin, yPosition);
  yPosition += 7;
  doc.text(`Public Key: ${publicKey}`, margin, yPosition);
  yPosition += 7;
  doc.text(`Report Date: ${new Date().toLocaleDateString()}`, margin, yPosition);
  yPosition += 12;

  // Transaction table header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  const colWidth = contentWidth / 5;
  
  doc.text('Date', margin, yPosition);
  doc.text('Amount', margin + colWidth, yPosition);
  doc.text('Category', margin + 2 * colWidth, yPosition);
  doc.text('Channel', margin + 3 * colWidth, yPosition);
  doc.text('Status', margin + 4 * colWidth, yPosition);
  
  yPosition += 8;
  doc.setDrawColor(200);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 3;

  // Transaction rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  let totalAmount = 0;
  transactions.forEach((tx) => {
    // Check if we need a new page
    if (yPosition > pageHeight - 20) {
      doc.addPage();
      yPosition = margin;
    }

    doc.text(tx.date, margin, yPosition);
    doc.text(`₱${tx.amount.toFixed(2)}`, margin + colWidth, yPosition);
    doc.text(tx.category, margin + 2 * colWidth, yPosition);
    doc.text(tx.channel, margin + 3 * colWidth, yPosition);
    doc.text(tx.verified ? '✓ Verified' : 'Pending', margin + 4 * colWidth, yPosition);
    
    yPosition += 7;
    totalAmount += tx.amount;
  });

  // Footer summary
  yPosition += 5;
  doc.setDrawColor(200);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('SUMMARY', margin, yPosition);
  yPosition += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Total Transactions: ${transactions.length}`, margin, yPosition);
  yPosition += 6;
  doc.text(`Total Amount: ₱${totalAmount.toFixed(2)}`, margin, yPosition);
  yPosition += 6;
  doc.text(`Average Transaction: ₱${(totalAmount / transactions.length).toFixed(2)}`, margin, yPosition);
  yPosition += 6;
  doc.text(
    `Highest Transaction: ₱${Math.max(...transactions.map((t) => t.amount)).toFixed(2)}`,
    margin,
    yPosition
  );

  // Footer note
  yPosition += 12;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.text(
    'This report is generated from immutable Stellar blockchain records.',
    pageWidth / 2,
    pageHeight - 15,
    { align: 'center', maxWidth: contentWidth }
  );
  doc.text(
    'Verify any transaction on the Stellar Explorer using the transaction hash.',
    pageWidth / 2,
    pageHeight - 10,
    { align: 'center', maxWidth: contentWidth }
  );

  // Save PDF
  doc.save(`Audsie_AuditReport_${merchantName}_${new Date().toISOString().split('T')[0]}.pdf`);
}
