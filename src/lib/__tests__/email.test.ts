/** @jest-environment node */
import { sendDeliveryNotification, sendAccessCodeEmail, sendCodeRecoveryEmail, sendTrialExpirationEmail, sendWelcomeEmail } from '../email';
const mockSend = jest.fn();
jest.mock('resend', () => ({ Resend: jest.fn().mockImplementation(() => ({ emails: { send: mockSend } })) }));
const resident = { to:'delivered@resend.dev', residentName:'Ana <script>', apartmentNumber:'101', condominiumName:'Teste', accessCode:'421639' };
const welcome = { to:resident.to, adminName:'Teste', condominiumName:'Teste', planName:'Basic', trialEndDate:'20/12/2026', email:resident.to };
beforeEach(() => {
  process.env.RESEND_API_KEY = 're_mock';
  process.env.RESEND_FROM = 'onboarding@resend.dev';
  mockSend.mockReset().mockResolvedValue({ data: { id: 'mock' }, error: null });
});
it('routes all five app notifications to Resend with HTML and plain text', async () => {
  await sendAccessCodeEmail(resident);
  await sendCodeRecoveryEmail(resident);
  await sendDeliveryNotification({ ...resident, trackingNumber:'ABC123', arrivalDate:'10/12/2026',arrivalTime:'11:20',sizeType:'MEDIUM' });
  await sendWelcomeEmail(welcome);
  await sendTrialExpirationEmail({ ...welcome,daysRemaining:2 });
  expect(mockSend).toHaveBeenCalledTimes(5);
  for (const [mail] of mockSend.mock.calls) {
    expect(mail.from).toContain('@chegouentrega.com.br');
    expect(mail.html).not.toContain('Ana <script>');
    expect(mail.text.length).toBeGreaterThan(25);
  }
  expect(mockSend.mock.calls[0][0].html).toContain(resident.accessCode);
  expect(mockSend.mock.calls[2][0].html).not.toContain(resident.accessCode);
});
it('does not accept a provider rejection as success', async () => {
  mockSend.mockResolvedValue({data:null,error:{name:'validation_error'}});
  await expect(sendAccessCodeEmail(resident)).rejects.toThrow('validation_error');
});
it('fails safely without a key', async () => {
  delete process.env.RESEND_API_KEY;
  await expect(sendAccessCodeEmail(resident)).rejects.toThrow('RESEND_API_KEY');
  expect(mockSend).not.toHaveBeenCalled();
});

it('exposes only the sender and configuration indicators in master settings', async () => {
  const { emailSettings } = await import('../email-settings');
  const previous = process.env.CRON_SECRET;
  try {
    process.env.CRON_SECRET = 'scheduler-test';
    expect(emailSettings()).toEqual({
      provider: 'Resend', fromEmail: 'Chegou Entrega <notificacoes@chegouentrega.com.br>',
      keyPresent: true, cronSecretPresent: true,
    });
    delete process.env.RESEND_API_KEY;
    expect(emailSettings().keyPresent).toBe(false);
  } finally {
    if (previous === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = previous;
  }
});
