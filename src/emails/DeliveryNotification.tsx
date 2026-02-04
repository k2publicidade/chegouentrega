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

interface DeliveryNotificationEmailProps {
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

const DeliveryNotificationEmail = ({
  residentName = 'Morador',
  apartmentNumber = '101',
  apartmentBlock,
  trackingNumber = 'BR123456789XX',
  accessCode = '123456',
  arrivalDate = '02/01/2026',
  arrivalTime = '14:30',
  sizeType = 'MEDIUM',
  condominiumName = 'Condomínio',
}: DeliveryNotificationEmailProps) => {
  const apartmentDisplay = apartmentBlock
    ? `${apartmentBlock} - ${apartmentNumber}`
    : apartmentNumber;

  const sizeLabels: Record<string, string> = {
    SMALL: 'Pequeno',
    MEDIUM: 'Médio',
    LARGE: 'Grande',
    EXTRA_LARGE: 'Extra Grande',
  };

  const loginUrl = process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/resident/login`
    : 'http://localhost:3000/resident/login';

  return (
    <Html>
      <Head />
      <Preview>Nova entrega chegou para você! 📦</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={h1}>📦 Chegou Entrega</Heading>
            <Text style={subtitle}>Sistema de Gerenciamento de Entregas</Text>
          </Section>

          {/* Main Content */}
          <Section style={content}>
            <Heading style={h2}>Olá, {residentName}!</Heading>
            <Text style={text}>
              Temos uma ótima notícia! Uma nova encomenda chegou para você em <strong>{condominiumName}</strong>.
            </Text>

            {/* Delivery Info Card */}
            <Section style={infoCard}>
              <Text style={infoLabel}>📍 Apartamento</Text>
              <Text style={infoValue}>{apartmentDisplay}</Text>

              <Hr style={divider} />

              <Text style={infoLabel}>📦 Rastreamento</Text>
              <Text style={infoValue}>{trackingNumber}</Text>

              <Hr style={divider} />

              <Text style={infoLabel}>📅 Data de Chegada</Text>
              <Text style={infoValue}>{arrivalDate} às {arrivalTime}</Text>

              <Hr style={divider} />

              <Text style={infoLabel}>📏 Tamanho</Text>
              <Text style={infoValue}>{sizeLabels[sizeType] || sizeType}</Text>
            </Section>

            {/* Access Code Section */}
            <Section style={accessCodeSection}>
              <Text style={accessCodeLabel}>🔑 Seu Código de Acesso</Text>
              <Section style={accessCodeBox}>
                <Text style={accessCodeText}>{accessCode}</Text>
              </Section>
              <Text style={accessCodeHint}>
                Use este código como senha para fazer login e liberar sua entrega
              </Text>
            </Section>

            {/* CTA Button */}
            <Section style={buttonContainer}>
              <Button style={button} href={loginUrl}>
                Acessar Portal do Morador
              </Button>
            </Section>

            {/* Instructions */}
            <Section style={instructions}>
              <Text style={instructionsTitle}>Como retirar sua encomenda:</Text>
              <Text style={instructionStep}>
                <strong>1.</strong> Acesse o Portal do Morador usando o link acima
              </Text>
              <Text style={instructionStep}>
                <strong>2.</strong> Faça login com seu email e o código de acesso
              </Text>
              <Text style={instructionStep}>
                <strong>3.</strong> Use o botão &quot;Escanear Entrega&quot; para confirmar a retirada
              </Text>
              <Text style={instructionStep}>
                <strong>4.</strong> Dirija-se à portaria para retirar seu pacote
              </Text>
            </Section>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Hr style={divider} />
            <Text style={footerText}>
              Este é um email automático. Por favor, não responda.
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

export default DeliveryNotificationEmail;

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
  backgroundColor: '#4F46E5',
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
  color: '#E0E7FF',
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

const infoCard = {
  backgroundColor: '#f9fafb',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '24px',
};

const infoLabel = {
  color: '#6b7280',
  fontSize: '12px',
  fontWeight: '600',
  textTransform: 'uppercase' as const,
  margin: '0 0 4px',
};

const infoValue = {
  color: '#1f2937',
  fontSize: '16px',
  fontWeight: '500',
  margin: '0 0 16px',
};

const divider = {
  borderColor: '#e5e7eb',
  margin: '12px 0',
};

const accessCodeSection = {
  textAlign: 'center' as const,
  marginBottom: '32px',
};

const accessCodeLabel = {
  color: '#1f2937',
  fontSize: '14px',
  fontWeight: '600',
  margin: '0 0 12px',
};

const accessCodeBox = {
  backgroundColor: '#4F46E5',
  borderRadius: '12px',
  padding: '24px',
  margin: '0 auto 12px',
  maxWidth: '280px',
};

const accessCodeText = {
  color: '#ffffff',
  fontSize: '36px',
  fontWeight: 'bold',
  letterSpacing: '8px',
  margin: '0',
  fontFamily: 'monospace',
};

const accessCodeHint = {
  color: '#6b7280',
  fontSize: '14px',
  margin: '0',
};

const buttonContainer = {
  textAlign: 'center' as const,
  marginBottom: '32px',
};

const button = {
  backgroundColor: '#4F46E5',
  borderRadius: '8px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '14px 32px',
};

const instructions = {
  backgroundColor: '#eff6ff',
  border: '1px solid #bfdbfe',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '24px',
};

const instructionsTitle = {
  color: '#1e40af',
  fontSize: '16px',
  fontWeight: '600',
  margin: '0 0 12px',
};

const instructionStep = {
  color: '#1e3a8a',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '8px 0',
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
