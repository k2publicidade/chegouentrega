import * as React from 'react';
import { Html, Head, Preview, Body, Container, Heading, Text, Button } from '@react-email/components';
import type { SendAccessCodeParams } from '@/lib/email';

export default function AccessCodeEmail(props: Omit<SendAccessCodeParams, 'to'> & { recovery: boolean }) {
  const { residentName, apartmentNumber, apartmentBlock, condominiumName, accessCode, recovery } = props;
  const title = recovery ? 'Seu código de acesso' : 'Bem-vindo ao portal do morador';
  const url = new URL('/resident/login', process.env.NEXT_PUBLIC_APP_URL || 'https://chegouentrega.com.br').href;
  return <Html lang="pt-BR">
    <Head />
    <Preview>{title} · {condominiumName}</Preview>
    <Body style={{ backgroundColor: '#f1f6fc', fontFamily: 'Arial, sans-serif', color: '#10203a', padding: '24px 10px' }}>
      <Container style={{ maxWidth: 512, backgroundColor: '#fff', borderRadius: 16, padding: 28 }}>
        <Text style={{ fontWeight: 700, color: '#1455c6' }}>Chegou Entrega</Text>
        <Heading style={{ fontSize: 26, lineHeight: '32px' }}>{title}</Heading>
        <Text>Olá, {residentName}! Use o código abaixo para acompanhar as encomendas do apartamento {apartmentNumber}{apartmentBlock ? ', bloco ' + apartmentBlock : ''}, em {condominiumName}.</Text>
        <Text style={{ fontFamily: 'monospace', fontSize: 32, letterSpacing: 5, textAlign: 'center', padding: 22, backgroundColor: '#eef5ff', borderRadius: 10 }}>{accessCode}</Text>
        <Button style={{ backgroundColor: '#123da8', color: '#fff', padding: '14px 22px', borderRadius: 9 }} href={url}>Acessar portal do morador</Button>
        <Text style={{ color: '#475569', fontSize: 13 }}>Guarde o código em segurança. Confirme a retirada só quando receber a encomenda na portaria.</Text>
        {recovery && <Text>Se não solicitou o código, avise a administração do condomínio.</Text>}
      </Container>
    </Body>
  </Html>;
}
