import nodemailer from 'nodemailer';
import fs from 'fs';

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else if (process.env.NODE_ENV === 'production') {
    throw new Error('SMTP não configurado — e-mails não podem ser enviados em produção.');
  } else {
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }
  return transporter;
}

export async function enviarEmail(opcoes: {
  para: string;
  assunto: string;
  html: string;
  anexos?: { filename: string; path: string }[];
}) {
  const de = process.env.EMAIL_INSTITUCIONAL || 'portal@acme-educacao.example';
  const assunto = String(opcoes.assunto || '')
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 180);
  const info = await getTransporter().sendMail({
    from: `Acme Educação <${de}>`,
    to: opcoes.para,
    subject: assunto,
    html: opcoes.html,
    attachments: opcoes.anexos,
  });

  if (!process.env.SMTP_HOST) {
    console.log('[EMAIL DEV]', JSON.stringify(info, null, 2));
  }
  return info;
}

export async function notificarInstitucional(assunto: string, html: string) {
  const destino = process.env.EMAIL_INSTITUCIONAL || 'contato@acme-educacao.example';
  return enviarEmail({ para: destino, assunto, html });
}

export function removerArquivoTemp(caminho: string) {
  try {
    if (fs.existsSync(caminho)) fs.unlinkSync(caminho);
  } catch {
    /* ignore */
  }
}
