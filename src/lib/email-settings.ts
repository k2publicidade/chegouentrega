// Only these non-secret fields may be returned by the master settings API.
export function emailSettings() {
  const configured = process.env.RESEND_FROM?.trim();
  const fromEmail = configured && !/@resend\.dev\b/i.test(configured)
    ? configured
    : 'Chegou Entrega <notificacoes@chegouentrega.com.br>';
  return {
    provider: 'Resend',
    fromEmail,
    keyPresent: Boolean(process.env.RESEND_API_KEY?.trim().startsWith('re_')),
    cronSecretPresent: Boolean(process.env.CRON_SECRET?.trim()),
  };
}
