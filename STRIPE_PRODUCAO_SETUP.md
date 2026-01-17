# 🚀 Configuração do Stripe em Produção - Condomtrack

## 📋 Checklist de Migração

- [ ] 1. Obter chaves de produção do Stripe
- [ ] 2. Criar produtos e planos no Stripe de produção
- [ ] 3. Configurar webhook de produção
- [ ] 4. Atualizar variáveis de ambiente de produção
- [ ] 5. Testar pagamentos reais
- [ ] 6. Monitorar primeiras transações

---

## 1️⃣ Obter Chaves de Produção do Stripe

### Passos:

1. **Acesse o Dashboard do Stripe**: https://dashboard.stripe.com
2. **Ative o modo Produção** (toggle no canto superior direito)
3. **Navegue para**: Developers > API keys
4. **Copie as seguintes chaves**:
   - **Publishable key** (começa com `pk_live_`)
   - **Secret key** (começa com `sk_live_`)

### ⚠️ IMPORTANTE:
- **NUNCA** compartilhe a `Secret key` publicamente
- **NUNCA** exponha a `Secret key` no frontend
- Guarde as chaves em local seguro (use gerenciador de senhas)

---

## 2️⃣ Criar Produtos e Planos no Stripe de Produção

### Opção A: Usando o Script Automático (RECOMENDADO)

```bash
# 1. Configure temporariamente a chave de produção no .env
STRIPE_SECRET_KEY=sk_live_SUA_CHAVE_AQUI

# 2. Execute o script de seed
npx tsx scripts/seed-plans.ts
```

Este script criará:
- ✅ 3 produtos no Stripe (Basic, Pro, Enterprise)
- ✅ 9 preços (3 planos × 3 períodos: mensal, semestral, anual)
- ✅ Sincronização automática com o banco de dados

### Opção B: Manual pelo Dashboard

Se preferir criar manualmente:

1. Acesse: https://dashboard.stripe.com/products
2. Crie os produtos conforme `scripts/seed-plans.ts`:

#### Plano Basic
- **Nome**: Basic
- **Descrição**: Ideal para condomínios pequenos com até 50 apartamentos
- **Preços**:
  - Mensal: R$ 49,90
  - Semestral: R$ 269,90 (6 meses)
  - Anual: R$ 499,90

#### Plano Pro
- **Nome**: Pro
- **Descrição**: Para condomínios médios que precisam de recursos avançados
- **Preços**:
  - Mensal: R$ 99,90
  - Semestral: R$ 539,90 (6 meses)
  - Anual: R$ 999,90

#### Plano Enterprise
- **Nome**: Enterprise
- **Descrição**: Solução completa para grandes condomínios e administradoras
- **Preços**:
  - Mensal: R$ 199,90
  - Semestral: R$ 1.079,90 (6 meses)
  - Anual: R$ 1.999,90

---

## 3️⃣ Configurar Webhook de Produção

### Por que Webhooks são necessários?

Os webhooks notificam sua aplicação sobre eventos do Stripe (pagamentos, falhas, cancelamentos, etc.).

### Configuração:

1. **Acesse**: https://dashboard.stripe.com/webhooks
2. **Clique em**: "Add endpoint"
3. **Configure**:
   - **URL do Endpoint**: `https://SEU_DOMINIO.com/api/webhooks/stripe`
   - **Eventos para escutar** (selecione os seguintes):
     ```
     customer.subscription.created
     customer.subscription.updated
     customer.subscription.deleted
     invoice.paid
     invoice.payment_failed
     checkout.session.completed
     payment_intent.succeeded
     payment_intent.payment_failed
     ```
4. **Copie o Webhook Secret** (começa com `whsec_`)

### ⚠️ IMPORTANTE:
- O webhook secret de produção é DIFERENTE do de teste
- Guarde o `whsec_` em local seguro

---

## 4️⃣ Atualizar Variáveis de Ambiente

### Para Desenvolvimento Local (.env):

```env
# Stripe - PRODUÇÃO
STRIPE_SECRET_KEY=sk_live_SUA_CHAVE_SECRETA_AQUI
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_SUA_CHAVE_PUBLICA_AQUI
STRIPE_WEBHOOK_SECRET=whsec_SEU_WEBHOOK_SECRET_AQUI
```

### Para Vercel/Produção:

1. **Acesse**: https://vercel.com/seu-usuario/condomtrack/settings/environment-variables
2. **Adicione as variáveis**:

| Nome da Variável | Valor | Ambiente |
|-----------------|-------|----------|
| `STRIPE_SECRET_KEY` | `sk_live_...` | Production |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_live_...` | Production |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` | Production |

3. **Redesploy** o projeto para aplicar as mudanças

### Via CLI do Vercel:

```bash
# Instale a CLI do Vercel (se ainda não tiver)
npm i -g vercel

# Configure as variáveis
vercel env add STRIPE_SECRET_KEY production
# Cole a chave sk_live_...

vercel env add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY production
# Cole a chave pk_live_...

vercel env add STRIPE_WEBHOOK_SECRET production
# Cole o whsec_...

# Redesploy
vercel --prod
```

---

## 5️⃣ Testar Pagamentos Reais

### ⚠️ ATENÇÃO: Isso envolve cartões de crédito reais!

### Testes Recomendados:

1. **Teste de Checkout**:
   - Acesse a página de pricing da aplicação
   - Selecione um plano
   - Complete o checkout com um cartão real
   - Verifique se a assinatura foi criada no Stripe Dashboard

2. **Teste de Webhook**:
   - Após o checkout, verifique os logs do webhook:
     - Vercel: https://vercel.com/seu-usuario/condomtrack/logs
     - Stripe: https://dashboard.stripe.com/webhooks/[webhook-id]
   - Confirme que os eventos foram processados com sucesso

3. **Teste de Cancelamento**:
   - Acesse o Customer Portal
   - Cancele a assinatura de teste
   - Verifique se o webhook de cancelamento foi processado

### Como usar cartões de teste em PRODUÇÃO:

**❌ NÃO É POSSÍVEL!** Em modo produção, apenas cartões reais funcionam.

**Recomendação**: Use um cartão real com valor baixo ou crie uma assinatura de teste e cancele imediatamente (o Stripe não cobra se cancelar antes do fim do período de teste).

---

## 6️⃣ Monitorar Primeiras Transações

### Dashboard do Stripe:

- **Pagamentos**: https://dashboard.stripe.com/payments
- **Assinaturas**: https://dashboard.stripe.com/subscriptions
- **Clientes**: https://dashboard.stripe.com/customers
- **Webhooks**: https://dashboard.stripe.com/webhooks

### Logs da Aplicação:

- **Vercel Logs**: https://vercel.com/seu-usuario/condomtrack/logs
- **Webhook Logs**: `/api/webhooks/stripe` retorna estatísticas em desenvolvimento

### Alertas Recomendados:

Configure alertas no Stripe para:
- Pagamentos falhados
- Webhooks falhados
- Disputas/chargebacks

---

## 🔐 Segurança em Produção

### Checklist de Segurança:

- [ ] Chaves secretas armazenadas apenas em variáveis de ambiente
- [ ] HTTPS habilitado em produção (Vercel faz isso automaticamente)
- [ ] Webhook signature validation ativa (já implementado em `src/app/api/webhooks/stripe/route.ts`)
- [ ] Rate limiting configurado (já implementado)
- [ ] Logs de auditoria habilitados (já implementado)

### Proteções já Implementadas:

✅ **Idempotency**: Previne processamento duplicado de webhooks
✅ **Rate Limiting**: Proteção contra abuse
✅ **Retry Logic**: Recuperação automática de falhas temporárias
✅ **Structured Logging**: Rastreamento completo de eventos

---

## 📊 Relatórios e Métricas

### Stripe Dashboard:

- **Revenue**: https://dashboard.stripe.com/revenue
- **MRR (Monthly Recurring Revenue)**: Visível no dashboard principal
- **Churn Rate**: https://dashboard.stripe.com/subscriptions

### Banco de Dados Local:

Consultas úteis:

```sql
-- Total de assinaturas ativas
SELECT COUNT(*) FROM "Subscription" WHERE status = 'ACTIVE';

-- Receita mensal por plano
SELECT
  sp.name,
  COUNT(s.id) as total_subscriptions,
  SUM(sp."monthlyPrice") as monthly_revenue
FROM "Subscription" s
JOIN "SubscriptionPlan" sp ON s."planId" = sp.id
WHERE s.status = 'ACTIVE'
GROUP BY sp.name;

-- Faturas pagas nos últimos 30 dias
SELECT COUNT(*)
FROM "Invoice"
WHERE status = 'PAID'
AND "paidAt" > NOW() - INTERVAL '30 days';
```

---

## 🚨 Troubleshooting

### Problema: "Webhook signature verification failed"

**Causa**: Webhook secret incorreto ou ausente

**Solução**:
1. Verifique se `STRIPE_WEBHOOK_SECRET` está configurado corretamente
2. Confirme que está usando o secret de PRODUÇÃO (não teste)
3. Redesploy a aplicação após alterar variáveis de ambiente

### Problema: "Stripe is not configured"

**Causa**: `STRIPE_SECRET_KEY` não encontrada

**Solução**:
1. Verifique se a variável está configurada no Vercel
2. Confirme o ambiente (Production/Preview/Development)
3. Redesploy

### Problema: Pagamento aprovado mas assinatura não criada

**Causa**: Webhook não está sendo processado

**Solução**:
1. Verifique logs do webhook no Stripe Dashboard
2. Confirme se a URL do webhook está correta
3. Teste manualmente: Stripe Dashboard > Webhooks > [seu webhook] > Send test webhook

---

## 📞 Suporte

### Stripe Support:
- Documentação: https://docs.stripe.com
- Support: https://support.stripe.com

### Issues Conhecidos:
- Veja `PLAN.md` e `PRISMA_FIX_PLAN.md` para problemas já documentados

---

## ✅ Checklist Final de Produção

Antes de considerar a migração completa:

- [ ] Chaves de produção configuradas
- [ ] Produtos criados no Stripe de produção
- [ ] Webhook configurado e testado
- [ ] Variáveis de ambiente atualizadas no Vercel
- [ ] Redesploy realizado
- [ ] Checkout testado com cartão real
- [ ] Webhook de pagamento bem-sucedido verificado
- [ ] Assinatura criada no banco de dados
- [ ] Customer Portal testado
- [ ] Cancelamento testado
- [ ] Logs monitorados (primeiras 24h)
- [ ] Backup do banco de dados realizado

---

## 📝 Notas Adicionais

### Ambiente Híbrido (Teste + Produção):

Se quiser manter ambos os ambientes:

1. **Desenvolvimento**: Use chaves `sk_test_` no `.env`
2. **Produção (Vercel)**: Use chaves `sk_live_` nas variáveis de ambiente

### Rollback para Modo Teste:

Se precisar voltar ao modo teste:

```bash
# Vercel
vercel env rm STRIPE_SECRET_KEY production
vercel env rm NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY production
vercel env rm STRIPE_WEBHOOK_SECRET production

# Adicione novamente com chaves de teste
vercel env add STRIPE_SECRET_KEY production
# Cole sk_test_...
```

---

## 🎯 Próximos Passos

Após configurar produção:

1. **Marketing**: Divulgue os planos
2. **Onboarding**: Crie tutoriais para clientes
3. **Suporte**: Prepare equipe para dúvidas sobre pagamento
4. **Métricas**: Configure dashboard de KPIs
5. **Otimização**: Monitore taxa de conversão e ajuste preços se necessário

---

**Data de Criação**: 2026-01-17
**Versão**: 1.0
**Status**: Pronto para produção ✅
