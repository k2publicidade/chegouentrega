import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import DeliveryNotificationEmail from '@/emails/DeliveryNotification';
import WelcomeEmail from '@/emails/WelcomeEmail';
import TrialExpirationEmail from '@/emails/TrialExpirationEmail';
import { render } from '@react-email/components';

const resend = new Resend(process.env.RESEND_API_KEY);

// SMTP transporter para Gmail ou outro provedor
const smtpTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export interface SendDeliveryNotificationParams {
  to: string;
  residentName: string;
  apartmentNumber: string;
  apartmentBlock?: string;
  trackingNumber: string;
  accessCode: string;
  arrivalDate: string;
  arrivalTime: string;
  sizeType: string;
  condominiumName: string;
}

export interface SendAccessCodeParams {
  to: string;
  residentName: string;
  apartmentNumber: string;
  apartmentBlock?: string;
  accessCode: string;
  condominiumName: string;
}

export interface SendCodeRecoveryParams {
  to: string;
  residentName: string;
  apartmentNumber: string;
  apartmentBlock?: string;
  accessCode: string;
  condominiumName: string;
}

export interface SendWelcomeEmailParams {
  to: string;
  adminName: string;
  condominiumName: string;
  planName: string;
  trialEndDate: string;
  email: string;
}

export interface SendTrialExpirationParams {
  to: string;
  adminName: string;
  condominiumName: string;
  planName: string;
  daysRemaining: number;
  trialEndDate: string;
}

// Verifica se SMTP está configurado
function isSmtpConfigured(): boolean {
  return !!(process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

// Verifica se está usando domínio de teste do Resend
function isResendTestDomain(): boolean {
  const from = process.env.RESEND_FROM || '';
  return from.includes('@resend.dev');
}

// Envia email via SMTP (Gmail, etc)
async function sendViaSMTP(
  to: string,
  subject: string,
  html: string
): Promise<{ success: boolean; data?: unknown }> {
  const info = await smtpTransporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });

  console.log('Email sent via SMTP:', info.messageId);
  return { success: true, data: info };
}

// Envia email via Resend
async function sendViaResend(
  to: string,
  subject: string,
  reactComponent: React.ReactElement
): Promise<{ success: boolean; data?: unknown }> {
  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_FROM || 'Chegou Entrega <onboarding@resend.dev>',
    to,
    subject,
    react: reactComponent,
  });

  if (error) {
    console.error('Resend error:', error);
    throw new Error(`Failed to send email via Resend: ${error.message}`);
  }

  console.log('Email sent via Resend:', data);
  return { success: true, data };
}

export async function sendDeliveryNotification(params: SendDeliveryNotificationParams) {
  try {
    const subject = `📦 Nova Entrega Chegou! - ${params.trackingNumber}`;
    const emailComponent = DeliveryNotificationEmail(params);

    // Se SMTP está configurado, usa SMTP (mais confiável para qualquer destinatário)
    if (isSmtpConfigured()) {
      console.log('Using SMTP to send email to:', params.to);
      const html = await render(emailComponent);
      return await sendViaSMTP(params.to, subject, html);
    }

    // Se está usando domínio de teste do Resend, avisa no log
    if (isResendTestDomain()) {
      console.warn(
        '⚠️ AVISO: Usando domínio de teste do Resend (onboarding@resend.dev).',
        'Emails só serão enviados para o email cadastrado na conta Resend.',
        'Para enviar para qualquer email, configure SMTP_USER e SMTP_PASSWORD no .env'
      );
    }

    // Usa Resend
    console.log('Using Resend to send email to:', params.to);
    return await sendViaResend(params.to, subject, emailComponent);
  } catch (error) {
    console.error('Error sending delivery notification:', error);
    throw error;
  }
}

export async function sendAccessCodeEmail(params: SendAccessCodeParams) {
  try {
    const subject = `🔑 Seu Código de Acesso - ${params.condominiumName}`;

    // HTML simples para o código de acesso
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">📦 Chegou Entrega</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">${params.condominiumName}</p>
          </div>

          <div style="background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
            <h2 style="color: #333; margin-top: 0;">Olá, ${params.residentName}!</h2>

            <p>Seu apartamento foi cadastrado no sistema de entregas do condomínio.</p>

            <div style="background: white; border: 2px solid #667eea; border-radius: 10px; padding: 25px; text-align: center; margin: 25px 0;">
              <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">Seu código de acesso:</p>
              <div style="font-size: 42px; font-weight: bold; color: #667eea; letter-spacing: 8px; font-family: monospace;">
                ${params.accessCode}
              </div>
            </div>

            <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 8px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #856404; font-size: 14px;">
                <strong>⚠️ Importante:</strong> Guarde este código com segurança. Você usará ele para acessar o sistema e confirmar a retirada de suas entregas.
              </p>
            </div>

            <div style="background: white; border-radius: 8px; padding: 20px; margin-top: 20px;">
              <h3 style="margin-top: 0; color: #333;">Informações do Apartamento:</h3>
              <p style="margin: 5px 0;"><strong>Apartamento:</strong> ${params.apartmentNumber}</p>
              ${params.apartmentBlock ? `<p style="margin: 5px 0;"><strong>Bloco:</strong> ${params.apartmentBlock}</p>` : ''}
            </div>

            <p style="margin-top: 25px;">
              Quando receber uma entrega, você será notificado por email e poderá acessar o sistema para confirmar a retirada.
            </p>
          </div>

          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>Este é um email automático do sistema Chegou Entrega.</p>
            <p>© ${new Date().getFullYear()} Chegou Entrega - Todos os direitos reservados</p>
          </div>
        </body>
      </html>
    `;

    // Se SMTP está configurado, usa SMTP
    if (isSmtpConfigured()) {
      console.log('Using SMTP to send access code email to:', params.to);
      return await sendViaSMTP(params.to, subject, html);
    }

    // Se está usando domínio de teste do Resend, avisa no log
    if (isResendTestDomain()) {
      console.warn(
        '⚠️ AVISO: Usando domínio de teste do Resend (onboarding@resend.dev).',
        'Emails só serão enviados para o email cadastrado na conta Resend.',
        'Para enviar para qualquer email, configure SMTP_USER e SMTP_PASSWORD no .env'
      );
    }

    // Usa Resend (via API direta com HTML)
    console.log('Using Resend to send access code email to:', params.to);
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM || 'Chegou Entrega <onboarding@resend.dev>',
      to: params.to,
      subject,
      html,
    });

    if (error) {
      console.error('Resend error:', error);
      throw new Error(`Failed to send email via Resend: ${error.message}`);
    }

    return { success: true, data };
  } catch (error) {
    console.error('Error sending access code email:', error);
    throw error;
  }
}

export async function sendCodeRecoveryEmail(params: SendCodeRecoveryParams) {
  try {
    const subject = `🔐 Recuperacao de Codigo - ${params.condominiumName}`;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">🔐 Recuperacao de Codigo</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">${params.condominiumName}</p>
          </div>

          <div style="background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
            <h2 style="color: #333; margin-top: 0;">Ola, ${params.residentName}!</h2>

            <p>Voce solicitou a recuperacao do seu codigo de acesso. Aqui esta seu <strong>novo codigo</strong>:</p>

            <div style="background: white; border: 2px solid #667eea; border-radius: 10px; padding: 25px; text-align: center; margin: 25px 0;">
              <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">Seu novo codigo de acesso:</p>
              <div style="font-size: 42px; font-weight: bold; color: #667eea; letter-spacing: 8px; font-family: monospace;">
                ${params.accessCode}
              </div>
            </div>

            <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 8px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #856404; font-size: 14px;">
                <strong>⚠️ Importante:</strong> Este codigo substitui o anterior. Guarde-o com seguranca!
              </p>
            </div>

            <div style="background: white; border-radius: 8px; padding: 20px; margin-top: 20px;">
              <h3 style="margin-top: 0; color: #333;">Suas informacoes:</h3>
              <p style="margin: 5px 0;"><strong>Apartamento:</strong> ${params.apartmentNumber}</p>
              ${params.apartmentBlock ? `<p style="margin: 5px 0;"><strong>Bloco:</strong> ${params.apartmentBlock}</p>` : ''}
            </div>

            <div style="background: #e8f4fd; border: 1px solid #bee5eb; border-radius: 8px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #0c5460; font-size: 14px;">
                <strong>🔒 Seguranca:</strong> Se voce nao solicitou esta recuperacao, entre em contato com a administracao do seu condominio imediatamente.
              </p>
            </div>

            <p style="margin-top: 25px;">
              Acesse o sistema em: <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://chegou-entrega.vercel.app'}/resident/login" style="color: #667eea;">Fazer Login</a>
            </p>
          </div>

          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>Este e um email automatico do sistema Chegou Entrega.</p>
            <p>© ${new Date().getFullYear()} Chegou Entrega - Todos os direitos reservados</p>
          </div>
        </body>
      </html>
    `;

    if (isSmtpConfigured()) {
      console.log('Using SMTP to send recovery email to:', params.to);
      return await sendViaSMTP(params.to, subject, html);
    }

    if (isResendTestDomain()) {
      console.warn(
        '⚠️ AVISO: Usando dominio de teste do Resend.',
        'Emails so serao enviados para o email cadastrado na conta Resend.'
      );
    }

    console.log('Using Resend to send recovery email to:', params.to);
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM || 'Chegou Entrega <onboarding@resend.dev>',
      to: params.to,
      subject,
      html,
    });

    if (error) {
      console.error('Resend error:', error);
      throw new Error(`Failed to send email via Resend: ${error.message}`);
    }

    return { success: true, data };
  } catch (error) {
    console.error('Error sending code recovery email:', error);
    throw error;
  }
}

export async function sendWelcomeEmail(params: SendWelcomeEmailParams) {
  try {
    const subject = '🎉 Bem-vindo ao Chegou Entrega!';
    const emailComponent = WelcomeEmail(params);

    // Se SMTP está configurado, usa SMTP
    if (isSmtpConfigured()) {
      console.log('Using SMTP to send welcome email to:', params.to);
      const html = await render(emailComponent);
      return await sendViaSMTP(params.to, subject, html);
    }

    // Se está usando domínio de teste do Resend, avisa no log
    if (isResendTestDomain()) {
      console.warn(
        '⚠️ AVISO: Usando domínio de teste do Resend (onboarding@resend.dev).',
        'Emails só serão enviados para o email cadastrado na conta Resend.',
        'Para enviar para qualquer email, configure SMTP_USER e SMTP_PASSWORD no .env'
      );
    }

    // Usa Resend
    console.log('Using Resend to send welcome email to:', params.to);
    return await sendViaResend(params.to, subject, emailComponent);
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw error;
  }
}

export async function sendTrialExpirationEmail(params: SendTrialExpirationParams) {
  try {
    const getSubject = () => {
      if (params.daysRemaining === 0) return '⏰ Seu trial expira HOJE!';
      if (params.daysRemaining === 1) return '⚠️ Seu trial expira AMANHÃ!';
      return `⚠️ Faltam ${params.daysRemaining} dias para seu trial expirar`;
    };

    const subject = getSubject();
    const billingUrl = process.env.NEXT_PUBLIC_APP_URL
      ? `${process.env.NEXT_PUBLIC_APP_URL}/admin/billing`
      : 'http://localhost:3000/admin/billing';

    const emailComponent = TrialExpirationEmail({
      ...params,
      billingUrl,
    });

    // Se SMTP está configurado, usa SMTP
    if (isSmtpConfigured()) {
      console.log(`Using SMTP to send trial expiration email (${params.daysRemaining}d) to:`, params.to);
      const html = await render(emailComponent);
      return await sendViaSMTP(params.to, subject, html);
    }

    // Se está usando domínio de teste do Resend, avisa no log
    if (isResendTestDomain()) {
      console.warn(
        '⚠️ AVISO: Usando domínio de teste do Resend (onboarding@resend.dev).',
        'Emails só serão enviados para o email cadastrado na conta Resend.'
      );
    }

    // Usa Resend
    console.log(`Using Resend to send trial expiration email (${params.daysRemaining}d) to:`, params.to);
    return await sendViaResend(params.to, subject, emailComponent);
  } catch (error) {
    console.error('Error sending trial expiration email:', error);
    throw error;
  }
}
