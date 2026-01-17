# 🚀 Stripe Produção - Guia Rápido (5 Minutos)

## O que você precisa fazer AGORA:

### 1️⃣ Obter Chaves do Stripe (2 min)

1. Acesse: https://dashboard.stripe.com
2. **Ative o modo PRODUÇÃO** (toggle superior direito)
3. Vá em: **Developers > API keys**
4. Copie:
   - `sk_live_...` (Secret key)
   - `pk_live_...` (Publishable key)

---

### 2️⃣ Criar Produtos no Stripe (1 min)

```bash
# 1. Configure a chave de produção temporariamente
# Edite o arquivo .env e coloque:
STRIPE_SECRET_KEY=sk_live_SUA_CHAVE_AQUI

# 2. Execute o script
npx tsx scripts/seed-plans.ts
```

Isso criará automaticamente:
- ✅ 3 produtos (Basic, Pro, Enterprise)
- ✅ 9 preços (mensal, semestral, anual)

---

### 3️⃣ Configurar Webhook (1 min)

1. Acesse: https://dashboard.stripe.com/webhooks
2. Clique em **"Add endpoint"**
3. Cole a URL: `https://seu-dominio.vercel.app/api/webhooks/stripe`
4. Selecione eventos:
   - `customer.subscription.*`
   - `invoice.*`
   - `checkout.session.completed`
5. Copie o **Webhook Secret** (`whsec_...`)

---

### 4️⃣ Configurar Vercel (1 min)

**Opção A - Via Dashboard (mais fácil):**

1. Acesse: https://vercel.com/seu-usuario/condomtrack/settings/environment-variables
2. Adicione 3 variáveis em **Production**:
   - `STRIPE_SECRET_KEY` = `sk_live_...`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` = `pk_live_...`
   - `STRIPE_WEBHOOK_SECRET` = `whsec_...`
3. **Redesploy** o projeto

**Opção B - Via Script (automático):**

```bash
chmod +x setup-stripe-production.sh
./setup-stripe-production.sh
```

---

## ✅ Pronto! Agora teste:

1. Acesse a página de pricing no site
2. Selecione um plano
3. Complete o checkout com um **cartão real**
4. Verifique a assinatura em: https://dashboard.stripe.com/subscriptions

---

## ⚠️ IMPORTANTE:

- ❌ **NÃO** use chaves `sk_test_` em produção
- ✅ **USE** chaves `sk_live_` em produção
- 🔒 **NUNCA** exponha `sk_live_` publicamente
- 📊 Monitore: https://dashboard.stripe.com/payments

---

## 🆘 Problemas?

Veja o guia completo: **STRIPE_PRODUCAO_SETUP.md**

---

## 📋 Checklist:

- [ ] Chaves `sk_live_` e `pk_live_` obtidas
- [ ] Script `seed-plans.ts` executado
- [ ] Webhook configurado no Stripe
- [ ] Variáveis configuradas no Vercel
- [ ] Redesploy realizado
- [ ] Checkout testado com cartão real
- [ ] Assinatura verificada no Dashboard

**Tempo total**: ~5 minutos 🎯
