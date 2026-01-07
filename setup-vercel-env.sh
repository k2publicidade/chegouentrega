#!/bin/bash

# Script para configurar variáveis de ambiente na Vercel
# Lê do arquivo .env local e adiciona na Vercel

set -e

echo "🚀 Configurando variáveis de ambiente na Vercel..."
echo ""

# Função para adicionar variável de ambiente
add_env() {
    local key=$1
    local value=$2

    if [ -z "$value" ]; then
        echo "⚠️  Pulando $key (vazio)"
        return
    fi

    echo "📦 Adicionando $key..."
    echo "$value" | vercel env add "$key" production preview development --yes > /dev/null 2>&1 && echo "✅ $key adicionado" || echo "❌ Erro ao adicionar $key"
}

# Carregar variáveis do .env
if [ ! -f .env ]; then
    echo "❌ Arquivo .env não encontrado!"
    exit 1
fi

# Exportar variáveis
set -a
source .env
set +a

echo "Variáveis críticas para Vercel:"
echo "================================"

# Database
add_env "DATABASE_URL" "$DATABASE_URL"
add_env "DIRECT_URL" "$DIRECT_URL"

# Supabase
add_env "NEXT_PUBLIC_SUPABASE_URL" "$NEXT_PUBLIC_SUPABASE_URL"
add_env "NEXT_PUBLIC_SUPABASE_ANON_KEY" "$NEXT_PUBLIC_SUPABASE_ANON_KEY"

# JWT
add_env "JWT_SECRET" "$JWT_SECRET"
add_env "JWT_REFRESH_SECRET" "$JWT_REFRESH_SECRET"

# Stripe
add_env "STRIPE_SECRET_KEY" "$STRIPE_SECRET_KEY"
add_env "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY" "$NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"
add_env "STRIPE_WEBHOOK_SECRET" "$STRIPE_WEBHOOK_SECRET"

# Email - Resend
if [ -n "$RESEND_API_KEY" ]; then
    add_env "RESEND_API_KEY" "$RESEND_API_KEY"
    add_env "RESEND_FROM" "$RESEND_FROM"
fi

# Email - SMTP (alternativo)
if [ -n "$SMTP_HOST" ]; then
    add_env "SMTP_HOST" "$SMTP_HOST"
    add_env "SMTP_PORT" "$SMTP_PORT"
    add_env "SMTP_SECURE" "$SMTP_SECURE"
    add_env "SMTP_USER" "$SMTP_USER"
    add_env "SMTP_PASSWORD" "$SMTP_PASSWORD"
    add_env "SMTP_FROM" "$SMTP_FROM"
fi

# OpenAI/OpenRouter (opcional)
if [ -n "$OPENAI_API_KEY" ]; then
    add_env "OPENAI_API_KEY" "$OPENAI_API_KEY"
fi

if [ -n "$OPENROUTER_API_KEY" ]; then
    add_env "OPENROUTER_API_KEY" "$OPENROUTER_API_KEY"
fi

# App Config
add_env "NEXT_PUBLIC_APP_URL" "${NEXT_PUBLIC_APP_URL:-https://condomtrack.vercel.app}"
add_env "NODE_ENV" "production"

echo ""
echo "✅ Configuração concluída!"
echo "🎯 Próximo passo: vercel --prod"
