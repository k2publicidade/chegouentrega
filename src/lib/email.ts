import { Resend } from 'resend';
import DeliveryNotificationEmail from '@/emails/DeliveryNotification';

const resend = new Resend(process.env.RESEND_API_KEY);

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

export async function sendDeliveryNotification(params: SendDeliveryNotificationParams) {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM || 'Chegou Entrega <onboarding@resend.dev>',
      to: params.to,
      subject: `📦 Nova Entrega Chegou! - ${params.trackingNumber}`,
      react: DeliveryNotificationEmail(params),
    });

    if (error) {
      console.error('Resend error:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }

    console.log('Email sent successfully:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Error sending delivery notification:', error);
    throw error;
  }
}
