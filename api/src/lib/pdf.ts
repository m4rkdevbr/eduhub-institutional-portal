import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export interface DadosPropostaPdf {
  nomeCliente: string;
  orgaoInteresse?: string;
  vertical: string;
  finalidade?: string;
  emailContato: string;
  mensagem?: string;
}

export async function gerarPdfProposta(dados: DadosPropostaPdf): Promise<string> {
  const storagePath = process.env.STORAGE_PATH || path.join(process.cwd(), 'storage');
  const pdfDir = path.join(storagePath, 'pdfs');
  fs.mkdirSync(pdfDir, { recursive: true });

  const nomeArquivo = `proposta-${Date.now()}.pdf`;
  const caminhoCompleto = path.join(pdfDir, nomeArquivo);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(caminhoCompleto);
    doc.pipe(stream);

    doc.fontSize(22).fillColor('#0B1526').text('Acme Educação', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(14).fillColor('#C5A059').text('Proposta Técnica Personalizada', { align: 'center' });
    doc.moveDown(2);

    doc.fontSize(11).fillColor('#333');
    doc.text(`Cliente: ${dados.nomeCliente}`);
    if (dados.orgaoInteresse) doc.text(`Órgão: ${dados.orgaoInteresse}`);
    doc.text(`Vertical: ${dados.vertical}`);
    if (dados.finalidade) doc.text(`Finalidade: ${dados.finalidade}`);
    doc.text(`E-mail: ${dados.emailContato}`);
    doc.moveDown();

    doc.text('Prezado(a) gestor(a),', { continued: false });
    doc.moveDown(0.5);
    doc.text(
      'A Acme Educação, com mais de 2 décadas de experiência em políticas públicas educacionais, ' +
        'apresenta soluções proprietárias alinhadas à BNCC, Fundeb e ECA Digital.',
      { align: 'justify' }
    );
    doc.moveDown();

    if (dados.mensagem) {
      doc.text('Mensagem do solicitante:', { underline: true });
      doc.moveDown(0.3);
      doc.text(dados.mensagem, { align: 'justify' });
      doc.moveDown();
    }

    doc.text('Soluções disponíveis:', { underline: true });
    doc.list([
      'Educação 360° — conformidade curricular e indicadores Saeb/Ideb',
      'Módulo Aura — acolhimento socioemocional e neurodivergência',
      'ESG & Compliance — evidências para auditoria e LGPD',
      'Sinalização escolar e projetos integrados',
    ]);
    doc.moveDown(2);

    doc.fontSize(9).fillColor('#666').text(
      'Documento gerado automaticamente pelo portal Acme. Conteúdo confidencial para uso institucional.',
      { align: 'center' }
    );

    doc.end();
    stream.on('finish', () => resolve(caminhoCompleto));
    stream.on('error', reject);
  });
}

export async function gerarPdfDossie(dados: {
  nomeCliente: string;
  emailContato: string;
  caseInteresse?: string;
}): Promise<string> {
  return gerarPdfProposta({
    nomeCliente: dados.nomeCliente,
    emailContato: dados.emailContato,
    vertical: 'educacao360',
    finalidade: 'dossieCase',
    mensagem: dados.caseInteresse ? `Interesse no case: ${dados.caseInteresse}` : undefined,
  });
}
