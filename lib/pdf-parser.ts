import pdfParse from "pdf-parse";

export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text;
}

export function cleanStatementText(rawText: string): string {
  return rawText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function generatePdfFilename(userId: string, originalName: string): string {
  const timestamp = Date.now();
  const safe = originalName.replace(/[^a-zA-Z0-9.-]/g, "_");
  return `${userId}/${timestamp}_${safe}`;
}
