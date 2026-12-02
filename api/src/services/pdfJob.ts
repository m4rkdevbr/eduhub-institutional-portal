import { prisma } from '../lib/prisma.js';
import { enviarEmail, notificarInstitucional, removerArquivoTemp } from '../lib/email.js';
import { gerarPdfProposta, gerarPdfDossie } from '../lib/pdf.js';
import type { PdfJobData } from '../lib/pdfQueue.js';

export async function processarJobPdf(job: PdfJobData) {
  if (job.tipo === 'proposta') {
    const caminhoPdf = await gerarPdfProposta(job.dados);

    await enviarEmail({
      para: job.dados.emailContato,
      assunto: 'Proposta Acme Educação — Documento Personalizado',
      html: `<p>Prezado(a) ${job.dados.nomeCliente},</p><p>Segue em anexo a proposta personalizada solicitada.</p>`,
      anexos: [{ filename: 'proposta-eduhub.pdf', path: caminhoPdf }],
    });

    await prisma.tabelaEnvioDocumento.create({
      data: {
        tipoDocumento: 'proposta',
        emailDestino: job.dados.emailContato,
        caminhoPdfGerado: caminhoPdf,
        parametrosPersonalizacao: job.dados,
        sucessoEnvio: true,
      },
    });

    removerArquivoTemp(caminhoPdf);
    return;
  }

  const caminhoPdf = await gerarPdfDossie(job.dados);

  await enviarEmail({
    para: job.dados.emailContato,
    assunto: 'Dossiê Acme — Case de Sucesso',
    html: `<p>Prezado(a) ${job.dados.nomeCliente},</p><p>Segue o dossiê solicitado.</p>`,
    anexos: [{ filename: 'dossie-eduhub.pdf', path: caminhoPdf }],
  });

  await notificarInstitucional(
    'Solicitação de dossiê',
    `<p>${job.dados.nomeCliente} (${job.dados.emailContato}) solicitou dossiê${job.dados.caseInteresse ? `: ${job.dados.caseInteresse}` : ''}</p>`
  );

  await prisma.tabelaEnvioDocumento.create({
    data: {
      tipoDocumento: 'dossie',
      emailDestino: job.dados.emailContato,
      caminhoPdfGerado: caminhoPdf,
      parametrosPersonalizacao: job.dados,
      sucessoEnvio: true,
    },
  });

  removerArquivoTemp(caminhoPdf);
}
