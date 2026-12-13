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

interface WelcomeEmailProps {
  adminName: string;
  condominiumName: string;
  planName: string;
  trialEndDate: string;
  email: string;
}

const WelcomeEmail = ({
  adminName = 'Admin',
  condominiumName = 'Condomínio',
  planName = 'Basic',
  trialEndDate = '15/01/2026',
  email = 'admin@example.com',
}: WelcomeEmailProps) => {
  const dashboardUrl = process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/admin/login`
    : 'https://chegouentrega.com.br/admin/login';

  const billingUrl = process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/admin/billing`
    : 'https://chegouentrega.com.br/admin/billing';

  return (
    <Html>
      <Head />
      <Preview>🎉 Bem-vindo ao Chegou Entrega! Seu trial de 7 dias começou.</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={h1}>🎉 Bem-vindo!</Heading>
            <Text style={subtitle}>Chegou Entrega - Sistema de Gerenciamento</Text>
          </Section>

          {/* Main Content */}
          <Section style={content}>
            <Heading style={h2}>Olá, {adminName}!</Heading>
            <Text style={text}>
              Estamos muito felizes em ter <strong>{condominiumName}</strong> conosco!
              Sua conta foi criada com sucesso e seu trial gratuito já está ativo.
            </Text>

            {/* Trial Info Card */}
            <Section style={trialCard}>
              <Text style={trialBadge}>✨ TRIAL GRATUITO ATIVADO</Text>

              <Text style={infoLabel}>📋 Plano</Text>
              <Text style={infoValue}>{planName}</Text>

              <Hr style={divider} />

              <Text style={infoLabel}>⏰ Duração do Trial</Text>
              <Text style={infoValue}>7 dias de acesso completo</Text>

              <Hr style={divider} />

              <Text style={infoLabel}>📅 Termina em</Text>
              <Text style={infoValue}>{trialEndDate}</Text>

              <Hr style={divider} />

              <Text style={benefitsTitle}>✅ Benefícios Incluídos:</Text>
              <Text style={benefitItem}>• Acesso a todos os recursos do plano {planName}</Text>
              <Text style={benefitItem}>• Sem cartão de crédito necessário</Text>
              <Text style={benefitItem}>• Cancele a qualquer momento</Text>
              <Text style={benefitItem}>• Suporte por chat em tempo real</Text>
            </Section>

            {/* CTA Buttons */}
            <Section style={buttonContainer}>
              <Button style={button} href={dashboardUrl}>
                Acessar Dashboard
              </Button>
            </Section>

            <Section style={buttonContainer}>
              <Button style={buttonSecondary} href={billingUrl}>
                Gerenciar Assinatura
              </Button>
            </Section>

            {/* Quick Start Guide */}
            <Section style={quickStart}>
              <Text style={quickStartTitle}>🚀 Primeiros Passos Recomendados:</Text>
              <Text style={step}>
                <strong>1.</strong> Cadastre apartamentos do seu condomínio
              </Text>
              <Text style={step}>
                <strong>2.</strong> Registre a primeira entrega
              </Text>
              <Text style={step}>
                <strong>3.</strong> Envie códigos de acesso aos moradores
              </Text>
              <Text style={step}>
                <strong>4.</strong> Explore todos os recursos do dashboard
              </Text>
            </Section>

            {/* Support Section */}
            <Section style={support}>
              <Text style={supportTitle}>💬 Precisa de Ajuda?</Text>
              <Text style={supportText}>
                Nossa equipe está disponível para ajudar você a aproveitar ao máximo o sistema.
                Entre em contato através do chat no dashboard ou responda este email.
              </Text>
            </Section>

            {/* Trial Reminder */}
            <Section style={reminder}>
              <Text style={reminderText}>
                <strong>💡 Lembrete:</strong> Você receberá avisos 2 dias e 1 dia antes do término do trial.
                Não se preocupe, não cobraremos nada sem seu consentimento!
              </Text>
            </Section>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Hr style={divider} />
            <Text style={footerText}>
              Você está recebendo este email porque criou uma conta em Chegou Entrega.
            </Text>
            <Text style={footerText}>
              Email: {email}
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

export default WelcomeEmail;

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
  backgroundColor: '#10B981',
  padding: '32px 20px',
  textAlign: 'center' as const,
};

const h1 = {
  color: '#ffffff',
  fontSize: '32px',
  fontWeight: 'bold',
  margin: '0 0 8px',
  padding: '0',
};

const subtitle = {
  color: '#D1FAE5',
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

const trialCard = {
  background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
  border: '2px solid #10B981',
  borderRadius: '12px',
  padding: '24px',
  marginBottom: '24px',
};

const trialBadge = {
  backgroundColor: '#10B981',
  color: '#ffffff',
  fontSize: '12px',
  fontWeight: 'bold',
  textAlign: 'center' as const,
  padding: '8px 16px',
  borderRadius: '20px',
  display: 'inline-block',
  margin: '0 0 16px',
};

const infoLabel = {
  color: '#065F46',
  fontSize: '12px',
  fontWeight: '600',
  textTransform: 'uppercase' as const,
  margin: '0 0 4px',
};

const infoValue = {
  color: '#064E3B',
  fontSize: '16px',
  fontWeight: '600',
  margin: '0 0 16px',
};

const benefitsTitle = {
  color: '#065F46',
  fontSize: '14px',
  fontWeight: '600',
  margin: '16px 0 8px',
};

const benefitItem = {
  color: '#064E3B',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '4px 0',
};

const divider = {
  borderColor: '#A7F3D0',
  margin: '12px 0',
};

const buttonContainer = {
  textAlign: 'center' as const,
  marginBottom: '16px',
};

const button = {
  backgroundColor: '#10B981',
  borderRadius: '8px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '14px 32px',
  width: '100%',
  maxWidth: '320px',
};

const buttonSecondary = {
  backgroundColor: '#ffffff',
  border: '2px solid #10B981',
  borderRadius: '8px',
  color: '#10B981',
  fontSize: '14px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 32px',
  width: '100%',
  maxWidth: '320px',
};

const quickStart = {
  backgroundColor: '#EFF6FF',
  border: '1px solid #BFDBFE',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '24px',
};

const quickStartTitle = {
  color: '#1E40AF',
  fontSize: '16px',
  fontWeight: '600',
  margin: '0 0 12px',
};

const step = {
  color: '#1E3A8A',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '8px 0',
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

const reminder = {
  backgroundColor: '#FEF3C7',
  border: '1px solid #FCD34D',
  borderRadius: '8px',
  padding: '16px',
  marginBottom: '24px',
};

const reminderText = {
  color: '#92400E',
  fontSize: '14px',
  lineHeight: '22px',
  margin: '0',
};

const footer = {
  padding: '0 40px 32px',
  textAlign: 'center' as const,
};

const footerText = {
  color: '#6b7280',
  fontSize: '12px',
  lineHeight: '20px',
  margin: '8px 0',
};
