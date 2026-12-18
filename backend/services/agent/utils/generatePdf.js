import PDFDocument from "pdfkit";
export function generatePdf({ title, sections }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 54 });
    const chunks = [];
    doc
      .on("data", (chunk) => chunks.push(chunk))
      .on("error", reject)
      .on("end", () => resolve(Buffer.concat(chunks)));
    doc
      .fillColor("#5134ac")
      .font("Helvetica-Bold")
      .fontSize(25)
      .text(title)
      .moveDown();
    for (const { heading, body } of sections) {
      if (doc.y > 700) doc.addPage();
      doc
        .font("Helvetica-Bold")
        .fontSize(16)
        .fillColor("#182743")
        .text(heading)
        .moveDown(0.4);
      doc
        .font("Helvetica")
        .fontSize(11)
        .fillColor("#354158")
        .text(body, { lineGap: 4 })
        .moveDown(1.2);
    }
    doc.end();
  });
}
