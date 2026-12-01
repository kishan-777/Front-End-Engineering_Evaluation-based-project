// PDF Export Service for PheW TuBe Timestamped Study Notes
// Built for Front End Engineering - II Project (Chitkara University)
import { jsPDF } from 'jspdf';

/**
 * Generates and downloads a clean, styled PDF document of study notes
 * @param {Object} params
 * @param {string} params.videoTitle
 * @param {string} params.channelName
 * @param {Array<{id: string, time: string, text: string, createdAt: string}>} params.notes
 */
export function exportNotesToPdf({ videoTitle, channelName, notes = [] }) {
  if (!notes || notes.length === 0) {
    throw new Error('No notes available to export.');
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner
  doc.setFillColor(15, 23, 42); // #0F172A Slate dark
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Red brand accent line
  doc.setFillColor(220, 38, 38); // #DC2626 YouTube red
  doc.rect(0, 26.5, pageWidth, 2.5, 'F');

  // App Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('PheW TuBe', margin, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225); // Slate 300
  doc.text('Focused Study & Interactive Revision Notes', margin, 18);

  // Meta Information Box
  let y = 35;
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.roundedRect(margin, y, contentWidth, 22, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.roundedRect(margin, y, contentWidth, 22, 2, 2, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  const truncatedTitle = videoTitle.length > 70 ? videoTitle.substring(0, 67) + '...' : videoTitle;
  doc.text(`Video: ${truncatedTitle}`, margin + 4, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  const exportDate = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  doc.text(`Channel: ${channelName}   |   Exported: ${exportDate}   |   Total Notes: ${notes.length}`, margin + 4, y + 15);

  y += 28;

  // Section Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Timestamped Study Notes', margin, y);
  y += 6;

  // Iterate over notes
  notes.forEach((item, index) => {
    // Check if near bottom of page, create new page if needed
    if (y > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }

    // Note Card Background
    const lines = doc.splitTextToSize(item.text, contentWidth - 32);
    const cardHeight = Math.max(14, lines.length * 5 + 8);

    doc.setFillColor(255, 255, 255);
    doc.roundedRect(margin, y, contentWidth, cardHeight, 1.5, 1.5, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentWidth, cardHeight, 1.5, 1.5, 'D');

    // Left accent bar
    doc.setFillColor(220, 38, 38);
    doc.rect(margin, y, 1.5, cardHeight, 'F');

    // Timestamp Badge
    doc.setFillColor(239, 68, 68); // Red-500
    doc.roundedRect(margin + 5, y + 3, 20, 6, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(item.time || '00:00', margin + 15, y + 7.2, { align: 'center' });

    // Note text
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    doc.text(lines, margin + 28, y + 7.5);

    y += cardHeight + 4;
  });

  // Footer on all pages
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // Slate 400
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.text('PheW TuBe (G15 - Chitkara University) • Ad-Free Focused Study Platform', margin, pageHeight - 7);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 7, { align: 'right' });
  }

  // Generate safe filename and download
  const safeTitle = (videoTitle || 'notes')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .substring(0, 30);
  doc.save(`PheW_TuBe_Notes_${safeTitle}.pdf`);
  return true;
}
