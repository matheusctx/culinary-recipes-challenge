import PDFDocument from 'pdfkit';
import { Receita } from '@prisma/client';
import { PassThrough } from 'stream';

export function generateRecipePdfStream(receita: any) {
  const doc = new PDFDocument();
  const stream = new PassThrough();
  
  doc.pipe(stream);
  doc.fontSize(20).text(receita.nome || 'Receita', { align: 'center' });
  doc.moveDown();

  if (receita.ingredientes) {
    doc.fontSize(14).text('Ingredientes:');
    doc.fontSize(12).text(receita.ingredientes);
    doc.moveDown();
  }

  doc.fontSize(14).text('Modo de preparo:');
  doc.fontSize(12).text(receita.modo_preparo);
  doc.end();
  return stream;
}
