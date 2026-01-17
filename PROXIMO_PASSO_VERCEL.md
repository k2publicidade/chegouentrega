# 🚀 Próximo Passo: Configurar Vercel

## ✅ O que JÁ foi feito:

- ✅ Produtos criados no Stripe de produção (Basic, Pro, Enterprise)
- ✅ Preços configurados (mensal, semestral, anual)
- ✅ Ambiente local restaurado (usando chaves de teste)

---

## 🎯 O que FALTA fazer:

### 1. Configurar Variáveis de Ambiente no Vercel

Você precisa adicionar 3 variáveis de ambiente no Vercel para **Production**:

| Variável | Valor |
|----------|-------|
| `STRIPE_SECRET_KEY` | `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` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_live_51RgRQ2Gr1ulKLu77ZFqTzELqdiT9y3xDYmJUQoP6zceBPUC8FoSh3bigmzSUoJTnBu4KpCegRUxa9qDQChmw9DpG00TDhILaWI` |
| `STRIPE_WEBHOOK_SECRET` | *(ainda não configurado - veja passo 2)* |

---

## 📋 Opções para Configurar:

### **Opção A: Via Dashboard do Vercel (Mais Fácil)**

1. Acesse: https://vercel.com/seu-usuario/condomtrack/settings/environment-variables

2. Para cada variável:
   - Clique em **"Add New"**
   - **Key**: Nome da variável (ex: `STRIPE_SECRET_KEY`)
   - **Value**: Cole o valor
   - **Environment**: Selecione **Production**
   - Clique em **"Save"**

3. Após adicionar as 3 variáveis, faça **Redesploy**:
   - Vá em: https://vercel.com/seu-usuario/condomtrack
   - Clique no último deployment
   - Clique nos 3 pontos (...) > **Redeploy**

---

### **Opção B: Via CLI do Vercel (Automatizado)**

Se tiver o Vercel CLI instalado:

```bash
# 1. Adicionar STRIPE_SECRET_KEY
vercel env add STRIPE_SECRET_KEY production
# Cole: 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

# 2. Adicionar NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
vercel env add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY production
# Cole: pk_live_51RgRQ2Gr1ulKLu77ZFqTzELqdiT9y3xDYmJUQoP6zceBPUC8FoSh3bigmzSUoJTnBu4KpCegRUxa9qDQChmw9DpG00TDhILaWI

# 3. Redesploy
vercel --prod
```

Se NÃO tiver o Vercel CLI:
```bash
npm install -g vercel
vercel login
```

---

### 2. Configurar Webhook no Stripe (CRÍTICO!)

⚠️ **SEM WEBHOOK, OS PAGAMENTOS NÃO FUNCIONARÃO CORRETAMENTE!**

1. Acesse: https://dashboard.stripe.com/webhooks

2. Clique em **"Add endpoint"**

3. Configure:
   - **URL do Endpoint**: `https://seu-dominio.vercel.app/api/webhooks/stripe`
     *(Substitua `seu-dominio.vercel.app` pela URL real do Vercel)*

   - **Eventos para escutar** (selecione TODOS abaixo):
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

4. Clique em **"Add endpoint"**

5. **COPIE O WEBHOOK SECRET** (começa com `whsec_`)

6. Adicione o `STRIPE_WEBHOOK_SECRET` no Vercel:
   - **Via Dashboard**: Settings > Environment Variables > Add New
     - Key: `STRIPE_WEBHOOK_SECRET`
     - Value: `whsec_...` (o que você copiou)
     - Environment: Production

   - **Via CLI**:
     ```bash
     vercel env add STRIPE_WEBHOOK_SECRET production
     # Cole: whsec_...
     ```

7. **Redesploy novamente** para aplicar o webhook secret

---

## 🧪 Como Testar:

### 1. Teste de Checkout

1. Acesse: `https://seu-dominio.vercel.app/pricing`
2. Selecione um plano (Basic, Pro ou Enterprise)
3. Clique em "Assinar"
4. Complete o checkout com um **cartão real** ⚠️

**Cartões de Teste NÃO funcionam em produção!**

### 2. Verificar Assinatura Criada

1. Stripe Dashboard: https://dashboard.stripe.com/subscriptions
2. Deve aparecer uma nova assinatura
3. Status: **Active** ✅

### 3. Verificar Webhook

1. Acesse: https://dashboard.stripe.com/webhooks/[seu-webhook-id]
2. Clique em **"Events"**
3. Deve mostrar eventos como:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `invoice.paid`

---

## 🔍 Como Encontrar a URL do Vercel:

```bash
# Via CLI
vercel ls

# Ou acesse o dashboard
https://vercel.com/seu-usuario/condomtrack
```

A URL de produção será algo como:
- `condomtrack.vercel.app`
- `seu-dominio-personalizado.com`

---

## ⚠️ IMPORTANTE:

### Segurança:

- ✅ `.env` local está usando chaves de **TESTE** (correto!)
- ✅ Vercel Production usará chaves de **PRODUÇÃO** (correto!)
- ✅ **NUNCA** commite o `.env` com chaves reais no Git

### Custos:

- 🔴 **Pagamentos reais serão processados!**
- 🔴 **Cartões serão cobrados de verdade!**
- 🔴 **Stripe cobra taxa por transação:** 2,79% + R$ 0,60

### Monitoramento:

Após configurar, monitore:
- **Pagamentos**: https://dashboard.stripe.com/payments
- **Assinaturas**: https://dashboard.stripe.com/subscriptions
- **Webhooks**: https://dashboard.stripe.com/webhooks

---

## 📞 Suporte:

Se algo der errado:
- Veja: `STRIPE_PRODUCAO_SETUP.md` (guia completo)
- Logs do Vercel: https://vercel.com/seu-usuario/condomtrack/logs
- Logs do Stripe: https://dashboard.stripe.com/webhooks

---

## ✅ Checklist Final:

- [ ] 3 variáveis adicionadas no Vercel Production
- [ ] Redesploy realizado
- [ ] Webhook configurado no Stripe
- [ ] Webhook secret adicionado no Vercel
- [ ] Redesploy final realizado
- [ ] Checkout testado com cartão real
- [ ] Assinatura aparece no Dashboard do Stripe
- [ ] Webhooks sendo processados (veja logs)

**Tempo estimado**: 10-15 minutos

---

**Próximo passo**: Configure as variáveis no Vercel e teste!
