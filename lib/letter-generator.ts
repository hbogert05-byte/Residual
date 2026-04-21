import jsPDF from "jspdf";

export function buildDemandLetterPdf(letterText: string): Buffer {
  const doc = new jsPDF({ unit: "pt", format: "letter" });

  const margin = 72; // 1 inch
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;
  const lineHeight = 14;
  let y = margin;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  const lines = letterText.split("\n");

  for (const line of lines) {
    const wrapped = doc.splitTextToSize(line || " ", maxWidth) as string[];
    for (const wl of wrapped) {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(wl, margin, y);
      y += lineHeight;
    }
    if (line === "") {
      y += lineHeight * 0.5;
    }
  }

  // jsPDF output returns string by default; use arraybuffer for Buffer conversion
  const arrayBuffer = doc.output("arraybuffer");
  return Buffer.from(arrayBuffer);
}

export function generateLetterFilename(userId: string, auditId: string): string {
  return `${userId}/demand_letter_${auditId}.pdf`;
}
