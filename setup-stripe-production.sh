#!/bin/bash

# ========================================
# Script de Configuração do Stripe em Produção
# ========================================
# Este script facilita a configuração das variáveis de ambiente do Stripe
# no Vercel para o ambiente de produção.
#
# Uso:
#   chmod +x setup-stripe-production.sh
#   ./setup-stripe-production.sh
# ========================================

set -e  # Exit on error

echo "🚀 Configuração do Stripe em Produção - Condomtrack"
echo "=================================================="
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Verificar se o Vercel CLI está instalado
if ! command -v vercel &> /dev/null; then
    echo -e "${RED}❌ Vercel CLI não encontrado!${NC}"
    echo ""
    echo "Instale com:"
    echo "  npm install -g vercel"
    echo ""
    exit 1
fi

echo -e "${GREEN}✅ Vercel CLI detectado${NC}"
echo ""

# Passo 1: Coletar informações
echo -e "${BLUE}📝 Passo 1: Informações das Chaves do Stripe${NC}"
echo "=============================================="
echo ""
echo "Acesse: https://dashboard.stripe.com/apikeys (modo LIVE/Produção)"
echo ""

read -p "Cole sua STRIPE_SECRET_KEY (sk_live_...): " STRIPE_SECRET_KEY
read -p "Cole sua NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY (pk_live_...): " STRIPE_PUBLISHABLE_KEY
read -p "Cole seu STRIPE_WEBHOOK_SECRET (whsec_...): " STRIPE_WEBHOOK_SECRET

echo ""

# Validação básica
if [[ ! $STRIPE_SECRET_KEY =~ ^sk_live_ ]]; then
    echo -e "${YELLOW}⚠️  ATENÇÃO: A chave secreta não começa com 'sk_live_'${NC}"
    read -p "Tem certeza que é uma chave de PRODUÇÃO? (s/N): " confirm
    if [[ ! $confirm =~ ^[Ss]$ ]]; then
        echo "Cancelado."
        exit 1
    fi
fi

if [[ ! $STRIPE_PUBLISHABLE_KEY =~ ^pk_live_ ]]; then
    echo -e "${YELLOW}⚠️  ATENÇÃO: A chave pública não começa com 'pk_live_'${NC}"
    read -p "Tem certeza que é uma chave de PRODUÇÃO? (s/N): " confirm
    if [[ ! $confirm =~ ^[Ss]$ ]]; then
        echo "Cancelado."
        exit 1
    fi
fi

# Passo 2: Configurar variáveis no Vercel
echo ""
echo -e "${BLUE}📤 Passo 2: Configurando Variáveis no Vercel${NC}"
echo "=============================================="
echo ""

# STRIPE_SECRET_KEY
echo "Configurando STRIPE_SECRET_KEY..."
echo "$STRIPE_SECRET_KEY" | vercel env add STRIPE_SECRET_KEY production

# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
echo "Configurando NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY..."
echo "$STRIPE_PUBLISHABLE_KEY" | vercel env add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY production

# STRIPE_WEBHOOK_SECRET
echo "Configurando STRIPE_WEBHOOK_SECRET..."
echo "$STRIPE_WEBHOOK_SECRET" | vercel env add STRIPE_WEBHOOK_SECRET production

echo ""
echo -e "${GREEN}✅ Variáveis configuradas com sucesso!${NC}"
echo ""

# Passo 3: Redesploy
echo -e "${BLUE}🚀 Passo 3: Redesploy${NC}"
echo "===================="
echo ""

read -p "Deseja fazer redesploy agora? (s/N): " deploy_now

if [[ $deploy_now =~ ^[Ss]$ ]]; then
    echo ""
    echo "Fazendo redesploy..."
    vercel --prod
    echo ""
    echo -e "${GREEN}✅ Redesploy concluído!${NC}"
else
    echo ""
    echo -e "${YELLOW}⚠️  Lembre-se de fazer redesploy para aplicar as mudanças:${NC}"
    echo "  vercel --prod"
fi

echo ""
echo "=================================================="
echo -e "${GREEN}🎉 Configuração Concluída!${NC}"
echo "=================================================="
echo ""
echo "Próximos passos:"
echo ""
echo "1. ✅ Criar produtos no Stripe:"
echo "   npx tsx scripts/seed-plans.ts"
echo ""
echo "2. ✅ Configurar webhook no Stripe Dashboard:"
echo "   https://dashboard.stripe.com/webhooks"
echo "   URL: https://seu-dominio.com/api/webhooks/stripe"
echo ""
echo "3. ✅ Testar checkout com cartão real"
echo ""
echo "4. ✅ Monitorar primeiras transações:"
echo "   https://dashboard.stripe.com/payments"
echo ""
echo "📖 Documentação completa: STRIPE_PRODUCAO_SETUP.md"
echo ""
