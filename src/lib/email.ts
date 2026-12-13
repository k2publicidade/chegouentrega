import { createHash } from 'node:crypto';
import { Resend } from 'resend';
import AccessCodeEmail from '@/emails/AccessCode';
import DeliveryNotificationEmail from '@/emails/DeliveryNotification';
import WelcomeEmail from '@/emails/WelcomeEmail';
import TrialExpirationEmail from '@/emails/TrialExpirationEmail';
import { render } from '@react-email/components';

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

const defaultFrom = 'Chegou Entrega <notificacoes@chegouentrega.com.br>';

async function send(to: string, subject: string, component: React.ReactElement, category: string) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key || !key.startsWith('re_')) throw new Error('RESEND_API_KEY ausente ou inválida');
  const configured = process.env.RESEND_FROM?.trim();
  const from = configured && !/@resend\.dev\b/i.test(configured) ? configured : defaultFrom;
  // Render here so a template error cannot be mistaken for provider acceptance.
  const html = await render(component);
  const text = await render(component, { plainText: true });
  const { data, error } = await new Resend(key).emails.send({
    from, to, subject: subject.replace(/[\r\n]/g, ' ').slice(0, 180),
    html, text, tags: [{ name: 'category', value: category }],
  }, category === 'trial' ? {
    idempotencyKey: 'trial-' + createHash('sha256').update(JSON.stringify([to, subject, text])).digest('hex'),
  } : undefined);
  if (error || !data?.id) {
    throw new Error('Resend: ' + (error?.name ?? 'missing_message_id'));
  }
  return { success: true, data: { id: data.id } };
}

export function sendDeliveryNotification(params: SendDeliveryNotificationParams) {
  return send(params.to, 'Sua encomenda chegou à portaria', DeliveryNotificationEmail(params), 'delivery');
}

export function sendAccessCodeEmail(params: SendAccessCodeParams) {
  return send(params.to, 'Acesso ao portal do morador', AccessCodeEmail({ ...params, recovery: false }), 'access');
}

export function sendCodeRecoveryEmail(params: SendCodeRecoveryParams) {
  return send(params.to, 'Seu código de acesso ao Chegou Entrega', AccessCodeEmail({ ...params, recovery: true }), 'recovery');
}

export function sendWelcomeEmail(params: SendWelcomeEmailParams) {
  return send(params.to, 'Boas-vindas ao Chegou Entrega', WelcomeEmail(params), 'welcome');
}

export function sendTrialExpirationEmail(params: SendTrialExpirationParams) {
  const billingUrl = new URL('/admin/billing', process.env.NEXT_PUBLIC_APP_URL || 'https://chegouentrega.com.br').href;
  const subject = params.daysRemaining <= 0 ? 'Seu período de teste termina hoje' :
    params.daysRemaining === 1 ? 'Seu período de teste termina amanhã' :
      'Seu período de teste termina em ' + params.daysRemaining + ' dias';
  return send(params.to, subject, TrialExpirationEmail({ ...params, billingUrl }), 'trial');
}
