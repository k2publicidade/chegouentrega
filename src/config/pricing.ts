/**
 * Pricing page configuration
 * Centralized content for easy A/B testing and updates
 */

export interface PricingTier {
  id: string;
  name: string;
  price: number;
  quarterlyPrice: number;
  description: string;
  features: string[];
  cta: string;
  badge: string | null;
  highlight: boolean;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface FoundersConfig {
  title: string;
  description: string;
  benefits: string[];
  deadline: string;
  limit: number;
  cta: string;
}

export interface PricingConfig {
  headline: string;
  subheadline: string;
  microcopy: string;
  tiers: PricingTier[];
  founders: FoundersConfig;
  faq: FAQItem[];
  whatsappLink: string;
}

export const pricingConfig: PricingConfig = {
  headline: "Entrega mais rápida, portaria mais leve, sem perder encomenda",
  subheadline: "Economize 2 horas por dia. Moradores recebem em 1 minuto. Sem extravio. Sem dor de cabeça.",
  microcopy: "Sem cartão de crédito agora • Teste 7 dias grátis • Cancela quando quiser",

  tiers: [
    {
      id: "basic",
      name: "BÁSICO",
      price: 0,
      quarterlyPrice: 0,
      description: "Para experimentar o sistema sem compromisso",
      features: [
        "Até 10 entregas por mês",
        "Gestão básica com QR code",
        "Histórico de 30 dias",
        "Suporte por email",
      ],
      cta: "Começar Grátis",
      badge: null,
      highlight: false,
    },
    {
      id: "advanced",
      name: "AVANÇADO",
      price: 129.99,
      quarterlyPrice: 350,
      description: "Para condomínios de pequeno e médio porte",
      features: [
        "Entregas ilimitadas",
        "Notificações automáticas por email",
        "Histórico completo",
        "Relatórios mensais",
        "Suporte prioritário por WhatsApp",
      ],
      cta: "Assinar por R$ 129,99/mês",
      badge: "MAIS POPULAR",
      highlight: true,
    },
    {
      id: "complete",
      name: "COMPLETO",
      price: 200,
      quarterlyPrice: 540,
      description: "Para grandes condomínios e redes",
      features: [
        "Tudo do Avançado, mais:",
        "Notificações por SMS",
        "Suporte 24/7",
        "Integração com portaria eletrônica",
        "Relatórios avançados + analytics",
        "Treinamento personalizado",
      ],
      cta: "Assinar por R$ 200/mês",
      badge: null,
      highlight: false,
    },
  ],

  founders: {
    title: "CONDOMÍNIOS FUNDADORES",
    description: "Primeiros 20 condomínios assinados:",
    benefits: [
      "Preço nunca sobe (trava permanente)",
      "Ganha upgrade grátis (pega um tier acima)",
      "7 dias para testar sem risco (dinheiro de volta se não gostar)",
    ],
    deadline: "31 de janeiro de 2026",
    limit: 20,
    cta: "QUERO SER CONDOMÍNIO FUNDADOR",
  },

  faq: [
    {
      question: "Meu porteiro não entende tecnologia. Como funciona?",
      answer: "Super simples. É só apontar a câmera do celular pro QR code (igual WhatsApp). A gente treina pessoalmente na primeira semana.",
    },
    {
      question: "Posso cancelar quando quiser?",
      answer: "Sim. Mensal sem compromisso — aviso 7 dias e pronto. Sem multa.",
    },
    {
      question: "E se o morador não tem smartphone?",
      answer: "Sem problema. Porteiro avisa pessoalmente (como faz hoje), mas tudo fica registrado no app. Zero risco de 'sumiu a entrega'.",
    },
    {
      question: "Qual plano devo escolher?",
      answer: "A maioria dos condomínios escolhe o AVANÇADO (R$ 129,99/mês). É o melhor custo-benefício com entregas ilimitadas. Se quer testar primeiro, comece pelo BÁSICO (gratuito).",
    },
    {
      question: "Vocês têm referências?",
      answer: "Sim. Estamos buscando casos de sucesso com nossos primeiros clientes. Tem interesse em ser referência (e ganhar trava de preço permanente)?",
    },
    {
      question: "Meus dados estão seguros?",
      answer: "Sim. Dados criptografados, backup automático. Conformidade com LGPD e política de privacidade clara. Temos mais detalhe no contrato.",
    },
  ],

  whatsappLink: "https://wa.me/5511999999999?text=Olá!%20Quero%20saber%20mais%20sobre%20o%20Chegou%20Entrega",
};

// Helper to format price in BRL
export function formatPrice(price: number): string {
  if (price === 0) {
    return 'Grátis';
  }

  // Check if price has decimals
  const hasDecimals = price % 1 !== 0;

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(price);
}
