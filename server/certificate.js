import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

const ink = '#192032';
const cobalt = '#2040C8';
const lime = '#D9F653';
const paper = '#FFFDF5';
const period = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

function text(doc, value, x, y, width, align = 'left') {
  return doc.text(value, x, y, { width, align, lineBreak: false });
}

function branchMark(doc, x, y, size) {
  doc.roundedRect(x, y, size, size, 7).lineWidth(1.8).fillAndStroke(lime, ink);
  doc
    .moveTo(x + 13, y + 13)
    .lineTo(x + 13, y + 32)
    .moveTo(x + 13, y + 28)
    .bezierCurveTo(x + 18, y + 28, x + 27, y + 24, x + 27, y + 14)
    .stroke(ink);
  for (const [dx, dy] of [
    [13, 12],
    [13, 33],
    [27, 14],
  ]) {
    doc.circle(x + dx, y + dy, 3.3).fillAndStroke(lime, ink);
  }
}

export async function certificatePdf(certificate, origin, { vectorQr = false } = {}) {
  const verification = new URL('/verifikasi/' + certificate.code, origin).href;
  const qr = vectorQr
    ? QRCode.create(verification, { errorCorrectionLevel: 'M' })
    : await QRCode.toBuffer(verification, { margin: 4, width: 260, errorCorrectionLevel: 'M' });
  const doc = new PDFDocument({
    layout: 'landscape',
    size: 'A4',
    margin: 0,
    info: { Title: 'Sertifikat Branch Academy', Author: 'Branch Academy' },
  });
  const chunks = [];
  const result = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  const { width, height } = doc.page;
  doc.rect(0, 0, width, height).fill('#F8F5E9');
  doc.rect(33, 34, width - 60, height - 62).fill(ink);
  doc
    .rect(27, 28, width - 60, height - 62)
    .lineWidth(2)
    .fillAndStroke(paper, ink);
  doc.rect(28, 29, 18, 408).fill(cobalt);
  branchMark(doc, 69, 55, 44);

  doc.fillColor(ink).font('Helvetica-Bold').fontSize(19);
  text(doc, 'Branch Academy', 127, 66, 365);
  doc.fillColor(cobalt).font('Helvetica-Bold').fontSize(10);
  text(doc, 'GIT & GITHUB DARI NOL', width - 304, 74, 230, 'right');
  doc
    .moveTo(70, 116)
    .lineTo(width - 73, 116)
    .lineWidth(1)
    .stroke(ink);

  doc.fillColor(cobalt).font('Helvetica-Bold').fontSize(14);
  text(doc, 'SERTIFIKAT PENYELESAIAN', 81, 156, width - 162, 'center');
  doc.fillColor(ink).font('Helvetica').fontSize(12);
  text(doc, 'Diberikan kepada', 81, 193, width - 162, 'center');
  doc.font('Helvetica-Bold').fontSize(42);
  while (doc.widthOfString(certificate.name) > width - 162 && doc.currentLineHeight() > 13) {
    doc.fontSize(doc.currentLineHeight() * 0.89);
  }
  text(doc, certificate.name, 81, 216, width - 162, 'center');
  doc
    .moveTo(145, 279)
    .lineTo(width - 145, 279)
    .lineWidth(1)
    .stroke('#A1A9C5');
  doc.font('Helvetica').fontSize(14);
  text(doc, 'Telah menyelesaikan jalur belajar', 81, 305, width - 162, 'center');
  doc.font('Helvetica-Bold').fontSize(26);
  text(doc, 'Git & GitHub dari Nol', 81, 334, width - 162, 'center');

  doc
    .rect(28, 437, width - 62, height - 472)
    .lineWidth(1)
    .fillAndStroke(lime, ink);
  doc.fillColor(ink).font('Helvetica-Bold').fontSize(10);
  text(doc, 'TANGGAL LULUS', 68, 462, 175);
  text(doc, 'KODE SERTIFIKAT', 286, 462, 345);
  doc.font('Helvetica-Bold').fontSize(15);
  text(doc, period.format(new Date(certificate.passedAt)), 68, 485, 206);
  doc.font('Courier').fontSize(12);
  text(doc, certificate.code, 286, 485, 350);
  const proofLabel = 'Lihat pull request yang dinilai';
  doc.fillColor(cobalt).font('Helvetica-Bold').fontSize(11);
  text(doc, proofLabel, 286, 510, 330);
  doc.link(286, 508, doc.widthOfString(proofLabel), 16, certificate.proof);
  const qrX = width - 149;
  if (vectorQr) {
    const count = qr.modules.size,
      cell = 86 / (count + 8);
    doc.rect(qrX, 449, 86, 86).fill('#FFFFFF');
    for (let y = 0; y < count; y++)
      for (let x = 0; x < count; x++) {
        if (qr.modules.get(y, x)) doc.rect(qrX + (x + 4) * cell, 449 + (y + 4) * cell, cell, cell);
      }
    doc.fill('#000000');
  } else doc.image(qr, qrX, 449, { width: 86 });
  doc.link(qrX, 449, 86, 86, verification);
  doc.end();
  return result;
}
