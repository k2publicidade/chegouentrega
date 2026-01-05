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
      id: "start",
      name: "COMEÇAR",
      price: 199,
      quarterlyPrice: 519,
      description: "Para testar a solução ou condomínios com poucas entregas",
      features: [
        "Gestão de entregas com QR code",
        "Histórico completo (quem recebeu, quando)",
        "Suporte por WhatsApp (resposta até 4h)",
      ],
      cta: "Assinar por R$ 199/mês",
      badge: null,
      highlight: false,
    },
    {
      id: "grow",
      name: "CRESCER",
      price: 449,
      quarterlyPrice: 1199,
      description: "Para condomínios 50–100 unidades (seu caso típico)",
      features: [
        "Tudo do COMEÇAR, mais:",
        "Notificações automáticas (SMS + app para morador)",
        "Relatórios mensais",
        "Suporte prioritário (resposta até 2h)",
        "Setup gratuito (a gente ativa para você)",
      ],
      cta: "Assinar por R$ 449/mês",
      badge: "RECOMENDADO",
      highlight: true,
    },
    {
      id: "dominate",
      name: "DOMINAR",
      price: 899,
      quarterlyPrice: 2399,
      description: "Para redes de condomínios ou quem quer máxima automação",
      features: [
        "Tudo do CRESCER, mais:",
        "Suporte 24/7 (telefone + WhatsApp + email)",
        "Integração com outros sistemas",
        "Acompanhamento de 4 semanas",
        "Relatórios avançados + analytics",
      ],
      cta: "Assinar por R$ 899/mês",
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
      question: "Qual é o ponto de partida — qual tier escolho?",
      answer: "90% dos condomínios escolhe CRESCER (R$ 449/mês). É o melhor custo-benefício. Mas se quer testar antes, começa por COMEÇAR (R$ 199).",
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
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}
