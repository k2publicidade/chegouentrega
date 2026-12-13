import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Hr,
  Button,
} from '@react-email/components';
import * as React from 'react';

interface TrialExpirationEmailProps {
  adminName: string;
  condominiumName: string;
  planName: string;
  daysRemaining: number;
  trialEndDate: string;
  billingUrl: string;
}

const TrialExpirationEmail = ({
  adminName = 'Admin',
  condominiumName = 'Condomínio',
  planName = 'Basic',
  daysRemaining = 2,
  trialEndDate = '15/01/2026',
  billingUrl = 'https://chegouentrega.com.br/admin/billing',
}: TrialExpirationEmailProps) => {
  const getUrgencyColor = () => {
    if (daysRemaining === 0) return '#DC2626'; // red-600
    if (daysRemaining === 1) return '#EA580C'; // orange-600
    return '#F59E0B'; // amber-500
  };

  const getUrgencyMessage = () => {
    if (daysRemaining === 0) return 'Seu trial expira HOJE!';
    if (daysRemaining === 1) return 'Seu trial expira AMANHÃ!';
    return `Faltam ${daysRemaining} dias para seu trial expirar`;
  };

  const urgencyColor = getUrgencyColor();

  return (
    <Html>
      <Head />
      <Preview>
        {getUrgencyMessage()} - Continue usando o Chegou Entrega
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={{
            ...header,
            backgroundColor: urgencyColor,
          }}>
            <Heading style={h1}>
              {daysRemaining === 0 ? '⏰' : '⚠️'} {getUrgencyMessage()}
            </Heading>
            <Text style={subtitle}>{condominiumName}</Text>
          </Section>

          {/* Main Content */}
          <Section style={content}>
            <Heading style={h2}>Olá, {adminName}!</Heading>

            <Text style={text}>
              {daysRemaining === 0 ? (
                <>
                  Seu período de trial gratuito do plano <strong>{planName}</strong> termina{' '}
                  <strong>hoje ({trialEndDate})</strong>.
                </>
              ) : daysRemaining === 1 ? (
                <>
                  Seu período de trial gratuito do plano <strong>{planName}</strong> termina{' '}
                  <strong>amanhã ({trialEndDate})</strong>.
                </>
              ) : (
                <>
                  Seu período de trial gratuito do plano <strong>{planName}</strong> termina em{' '}
                  <strong>{daysRemaining} dias ({trialEndDate})</strong>.
                </>
              )}
            </Text>

            {/* Urgency Card */}
            <Section style={{
              ...urgencyCard,
              borderColor: urgencyColor,
            }}>
              <Text style={{
                ...urgencyBadge,
                backgroundColor: urgencyColor,
              }}>
                {daysRemaining === 0 ? 'AÇÃO NECESSÁRIA HOJE' : 'AÇÃO NECESSÁRIA'}
              </Text>

              <Text style={urgencyText}>
                {daysRemaining === 0 ? (
                  <>
                    Para continuar usando o Chegou Entrega sem interrupções, você precisa{' '}
                    <strong>ativar sua assinatura hoje</strong>.
                  </>
                ) : (
                  <>
                    Para continuar usando o Chegou Entrega sem interrupções, escolha um plano e{' '}
                    ative sua assinatura.
                  </>
                )}
              </Text>
            </Section>

            {/* CTA Button */}
            <Section style={buttonContainer}>
              <Button style={{
                ...button,
                backgroundColor: urgencyColor,
              }} href={billingUrl}>
                {daysRemaining === 0 ? 'Ativar Agora' : 'Escolher Plano'}
              </Button>
            </Section>

            {/* Benefits Reminder */}
            <Section style={benefitsSection}>
              <Text style={benefitsTitle}>✨ Com a assinatura você continua tendo:</Text>
              <Text style={benefitItem}>• Gerenciamento ilimitado de entregas</Text>
              <Text style={benefitItem}>• Notificações automáticas por email</Text>
              <Text style={benefitItem}>• Sistema de QR Code para confirmação</Text>
              <Text style={benefitItem}>• Suporte prioritário via chat</Text>
              <Text style={benefitItem}>• Relatórios e estatísticas detalhadas</Text>
            </Section>

            {/* What Happens Section */}
            <Section style={warningSection}>
              <Text style={warningTitle}>
                {daysRemaining === 0 ? '🔒 O que acontece se não ativar hoje?' : '🔒 O que acontece após o trial?'}
              </Text>
              <Text style={warningText}>
                Após o término do trial, o acesso ao sistema será suspenso até que uma assinatura seja ativada.
                Todos os seus dados estarão seguros e serão restaurados assim que você reativar sua conta.
              </Text>
            </Section>

            {/* Support Section */}
            <Section style={support}>
              <Text style={supportTitle}>💬 Precisa de Ajuda?</Text>
              <Text style={supportText}>
                Nossa equipe está disponível para ajudar você a escolher o melhor plano ou tirar dúvidas.
                Entre em contato através do chat no dashboard ou responda este email.
              </Text>
            </Section>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Hr style={divider} />
            <Text style={footerText}>
              Você está recebendo este email porque seu trial do Chegou Entrega está próximo do fim.
            </Text>
            <Text style={footerText}>
              © 2026 Chegou Entrega. Todos os direitos reservados.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export default TrialExpirationEmail;

// Styles
const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0',
  marginBottom: '64px',
  maxWidth: '600px',
};

const header = {
  padding: '32px 20px',
  textAlign: 'center' as const,
};

const h1 = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '0 0 8px',
  padding: '0',
};

const subtitle = {
  color: 'rgba(255, 255, 255, 0.9)',
  fontSize: '14px',
  margin: '0',
  padding: '0',
};

const content = {
  padding: '32px 40px',
};

const h2 = {
  color: '#1f2937',
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '0 0 16px',
};

const text = {
  color: '#374151',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '0 0 24px',
};

const urgencyCard = {
  background: '#FEF2F2',
  border: '2px solid #DC2626',
  borderRadius: '12px',
  padding: '24px',
  marginBottom: '24px',
};

const urgencyBadge = {
  color: '#ffffff',
  fontSize: '12px',
  fontWeight: 'bold',
  textAlign: 'center' as const,
  padding: '8px 16px',
  borderRadius: '20px',
  display: 'inline-block',
  margin: '0 0 16px',
};

const urgencyText = {
  color: '#7F1D1D',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '0',
  fontWeight: '500',
};

const buttonContainer = {
  textAlign: 'center' as const,
  marginBottom: '32px',
};

const button = {
  borderRadius: '8px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '16px 40px',
  width: '100%',
  maxWidth: '320px',
};

const benefitsSection = {
  backgroundColor: '#F0FDF4',
  border: '1px solid #BBF7D0',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '24px',
};

const benefitsTitle = {
  color: '#065F46',
  fontSize: '16px',
  fontWeight: '600',
  margin: '0 0 12px',
};

const benefitItem = {
  color: '#064E3B',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '4px 0',
};

const warningSection = {
  backgroundColor: '#FEF3C7',
  border: '1px solid #FCD34D',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '24px',
};

const warningTitle = {
  color: '#92400E',
  fontSize: '16px',
  fontWeight: '600',
  margin: '0 0 8px',
};

const warningText = {
  color: '#78350F',
  fontSize: '14px',
  lineHeight: '22px',
  margin: '0',
};

const support = {
  backgroundColor: '#F9FAFB',
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '24px',
};

const supportTitle = {
  color: '#1F2937',
  fontSize: '16px',
  fontWeight: '600',
  margin: '0 0 8px',
};

const supportText = {
  color: '#6B7280',
  fontSize: '14px',
  lineHeight: '22px',
  margin: '0',
};

const footer = {
  padding: '0 40px 32px',
  textAlign: 'center' as const,
};

const divider = {
  borderColor: '#E5E7EB',
  margin: '12px 0',
};

const footerText = {
  color: '#6b7280',
  fontSize: '12px',
  lineHeight: '20px',
  margin: '8px 0',
};
