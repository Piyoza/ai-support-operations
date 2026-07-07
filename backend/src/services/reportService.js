import PDFDocument from 'pdfkit';

export const buildCSV = (rows, headers) => {
  const headerLine = headers.join(',');
  const lines = rows.map((row) =>
    headers.map((h) => {
      const val = row[h] ?? '';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    }).join(',')
  );
  return [headerLine, ...lines].join('\n');
};

export const buildPDFBuffer = (title, sections) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(20).text(title, { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(2);

    sections.forEach(({ heading, content, table }) => {
      if (heading) {
        doc.fontSize(14).text(heading, { underline: true });
        doc.moveDown(0.5);
      }
      if (content) {
        doc.fontSize(10).text(content);
        doc.moveDown();
      }
      if (table?.length) {
        table.forEach((row) => doc.fontSize(9).text(row));
        doc.moveDown();
      }
    });

    doc.end();
  });
