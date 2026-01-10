# 📋 Plano de Correção do Fluxo de Assinatura Stripe

## 🎯 Objetivo
Corrigir o problema onde usuários não conseguem finalizar assinaturas porque os botões dos planos não redirecionam para o Stripe Checkout para concluir o pagamento.

## 📊 Análise do Problema

### Fluxo Atual (BROKEN)
1. Usuário acessa /pricing
2. Clica no botão de um plano
3. Vai para /admin/register?plan={planId}&period={billingPeriod}
4. Preenche cadastro e seleciona o plano
5. Clica em "Começar Trial Grátis"
6. Chama /api/admin/onboarding
7. Cria assinatura TRIAL no banco (SEM STRIPE!) ❌
8. Redireciona para /admin/onboarding

PROBLEMAS:
- NUNCA cria sessão de checkout do Stripe
- NUNCA redireciona para o Stripe para configurar pagamento
- Trial criado sem configuração de cobrança futura

## 🔧 Soluções Propostas

### 1. CORREÇÃO PRINCIPAL - Modificar fluxo de registro

Arquivos:
- src/app/admin/register/page.tsx
- src/app/api/admin/checkout/create/route.ts

Mudanças:
- Chamar /api/admin/checkout/create em vez de /api/admin/onboarding
- Redirecionar para Stripe Checkout URL
- Webhook atualiza banco após pagamento

## ✅ Critérios de Sucesso

1. Usuário novo é redirecionado para Stripe Checkout
2. Usuário insere cartão no Stripe
3. Webhook atualiza banco
4. Usuário vai para /admin/checkout/success

## 📋 Próximos Passos

1. Backup do código
2. Modificar endpoint /api/admin/checkout/create/route.ts
3. Modificar /admin/register/page.tsx
4. Testar fluxo completo
5. Deploy
