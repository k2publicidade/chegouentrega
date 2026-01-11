# Plano de Implementação: Sistema Completo de Assinaturas e Pagamentos com Stripe

## Status da Análise
✅ **Exploração Completa** - O projeto já possui uma base sólida de integração com Stripe

## Descobertas Importantes

### 1. Infraestrutura Existente (✅ JÁ IMPLEMENTADO)

O projeto já possui:

#### A) Schema do Banco de Dados Completo
- ✅ Modelo `SubscriptionPlan` (planos de assinatura)
- ✅ Modelo `Subscription` (assinaturas dos condomínios)
- ✅ Modelo `Invoice` (faturas/notas fiscais)
- ✅ Modelo `UsageHistory` (histórico de uso)
- ✅ Modelo `MasterAdmin` (super administradores)
- ✅ Modelo `AuditLog` (auditoria de ações)
- ✅ Enums: `SubscriptionStatus`, `InvoiceStatus`
- ✅ Relacionamento: `Condominium.subscription` (1:1)

#### B) Integração Stripe (✅ COMPLETA)
**Arquivos:**
- ✅ `src/lib/stripe.ts` - Cliente Stripe configurado
- ✅ `src/services/stripe-subscription-service.ts` - 3 serviços completos:
  - `StripePlanService` - Sincronizar planos com Stripe
  - `StripeSubscriptionService` - Criar/cancelar/alterar assinaturas
  - `StripeWebhookService` - Processar webhooks do Stripe

**Funcionalidades:**
- ✅ Criar sessão de checkout
- ✅ Criar customer no Stripe
- ✅ Criar/cancelar/reativar assinaturas
- ✅ Alterar plano (upgrade/downgrade)
- ✅ Portal do cliente (billing portal)
- ✅ Sincronizar planos para Stripe (Products + Prices)
- ✅ Webhooks implementados:
  - `customer.subscription.created/updated/deleted`
  - `invoice.paid/payment_failed`
  - `checkout.session.completed`

#### C) API Routes Master (✅ COMPLETAS)
**Localização:** `src/app/master/api/`

**Planos:**
- ✅ `GET /master/api/plans` - Listar planos
- ✅ `POST /master/api/plans` - Criar plano
- ✅ `PUT /master/api/plans/[id]` - Atualizar plano
- ✅ `DELETE /master/api/plans/[id]` - Deletar plano
- ✅ `POST /master/api/plans/sync` - Sincronizar com Stripe

**Assinaturas:**
- ✅ `GET /master/api/subscriptions` - Listar assinaturas
- ✅ `POST /master/api/subscriptions/checkout` - Criar checkout
- ✅ `POST /master/api/subscriptions/portal` - Portal do cliente
- ✅ `PATCH /master/api/subscriptions/[id]` - Gerenciar assinatura
- ✅ `PUT /master/api/condominiums/[id]/subscription` - Atualizar assinatura

**Webhooks:**
- ✅ `POST /api/webhooks/stripe` - Webhook handler com verificação de assinatura

#### D) UI Master (✅ IMPLEMENTADA)
**Páginas:**
- ✅ `/master/plans` - Listagem de planos
- ✅ `/master/plans/new` - Criar plano
- ✅ `/master/plans/[id]` - Editar plano
- ✅ `/master/subscriptions` - Dashboard de assinaturas (MRR, filtros, stats)

**Componentes:**
- ✅ `PlanForm` - Formulário completo de planos
- ✅ `PlanCard` - Card de visualização de plano
- ✅ Página de subscriptions com:
  - Stats (Total, Ativos, Trial, Atrasados, MRR)
  - Filtros (busca e status)
  - Ações (cancelar, reativar, portal)

#### E) Configuração Pricing (✅ PARCIAL)
- ✅ `src/config/pricing.ts` - Configuração de preços para landing page
- ✅ `src/app/pricing/page.tsx` - Landing page pública de preços

### 2. Gaps Identificados (❌ FALTAM IMPLEMENTAR)

#### A) Controle de Acesso Baseado em Plano (Admin Portal)
**Status:** ❌ NÃO EXISTE

**Problema:** Atualmente, não há restrições baseadas no plano da assinatura no portal do admin. Todos os admins têm acesso total, independente do plano contratado.

**Necessário:**
1. Middleware/Guard para verificar limites do plano
2. Componentes UI para exibir limites e upgrades
3. Bloqueios/avisos quando limite é atingido
4. Dashboard de billing para admins

#### B) Admin Billing Dashboard
**Status:** ❌ NÃO EXISTE

**Problema:** Admins de condomínios não têm visibilidade da própria assinatura.

**Necessário:**
1. Página `/admin/(dashboard)/billing` ou `/admin/(dashboard)/subscription`
2. Mostrar plano atual, próxima cobrança, histórico de faturas
3. Botões para upgrade/downgrade
4. Link para Stripe Customer Portal

#### C) Fluxo de Onboarding com Seleção de Plano
**Status:** ❌ NÃO EXISTE

**Problema:** No registro de condomínio (`/admin/register`), não há seleção de plano.

**Necessário:**
1. Step de seleção de plano no registro
2. Integração com Stripe Checkout
3. Criar assinatura ao completar registro

#### D) Monitoramento de Uso (Usage Tracking)
**Status:** ⚠️ PARCIALMENTE IMPLEMENTADO

**Problema:**
- Modelo `UsageHistory` existe no schema
- Subscription tem campos `currentUsageApartments`, `currentUsageAdmins`, `currentDeliveriesThisMonth`
- Mas não há código que atualiza esses campos automaticamente

**Necessário:**
1. Hooks/triggers para contar uso em tempo real
2. Background job para resetar contador mensal
3. API endpoint para consultar uso atual

#### E) Notificações de Billing
**Status:** ⚠️ ESTRUTURA EXISTE, LÓGICA FALTA

**Problema:**
- Sistema de notificações existe (`Notification` model)
- Tipos de notificação billing existem no enum: `SUBSCRIPTION_EXPIRING`, `SUBSCRIPTION_EXPIRED`, `INVOICE_PAID`, `INVOICE_FAILED`
- Mas não há código que cria essas notificações

**Necessário:**
1. Criar notificações no webhook handler
2. Email quando assinatura expira
3. Email quando pagamento falha

#### F) Página Pública de Pricing/Checkout
**Status:** ⚠️ PARCIAL

**Existente:**
- ✅ `/pricing` - Landing page de preços
- ✅ Componentes: `TierCard`, `Hero`, `FAQ`

**Faltando:**
- ❌ Fluxo de checkout para novos clientes
- ❌ Integração com `/admin/register`

## Arquitetura Proposta

### 1. Controle de Acesso por Plano (Feature Gating)

#### 1.1. Criar Helper de Verificação de Limites
**Arquivo:** `src/lib/subscription-limits.ts` (NOVO)

```typescript
// Verificar se condomínio pode criar apartamento
export async function canCreateApartment(condominiumId: string): Promise<boolean>

// Verificar se pode criar admin
export async function canCreateAdmin(condominiumId: string): Promise<boolean>

// Verificar se pode criar entrega
export async function canCreateDelivery(condominiumId: string): Promise<boolean>

// Verificar se tem acesso a feature
export async function hasFeature(condominiumId: string, feature: string): Promise<boolean>

// Obter limites e uso atual
export async function getSubscriptionLimits(condominiumId: string)
```

#### 1.2. Middleware de Validação de Limites
**Arquivo:** `src/middleware/subscription-check.ts` (NOVO)

Validar limites antes de criar recursos:
- Interceptar criação de apartments, admins, deliveries
- Retornar erro 402 (Payment Required) se limite atingido

#### 1.3. Componente de Upgrade
**Arquivo:** `src/components/admin/UpgradePrompt.tsx` (NOVO)

Exibir quando limite é atingido:
- Modal/banner sugerindo upgrade
- Link para billing dashboard
- Comparação de planos

### 2. Admin Billing Dashboard

#### 2.1. Página de Billing
**Arquivo:** `src/app/admin/(dashboard)/billing/page.tsx` (NOVO)

Seções:
- **Plano Atual:** Nome, preço, limites, uso atual
- **Próxima Cobrança:** Data e valor
- **Histórico de Faturas:** Tabela com links para PDFs
- **Gerenciar Assinatura:** Botões para Stripe Portal

#### 2.2. API Route para Admin
**Arquivo:** `src/app/admin/api/billing/route.ts` (NOVO)

```typescript
GET /admin/api/billing
- Retorna subscription atual do condomínio
- Inclui plan, invoices, usage

POST /admin/api/billing/portal
- Redireciona para Stripe Customer Portal
```

#### 2.3. Componentes
**Arquivos:** `src/components/admin/billing/` (NOVO)
- `PlanCard.tsx` - Exibir plano atual
- `UsageStats.tsx` - Barras de progresso de uso
- `InvoiceHistory.tsx` - Tabela de faturas
- `UpgradeOptions.tsx` - Comparar planos

### 3. Fluxo de Onboarding

#### 3.1. Modificar Página de Registro
**Arquivo:** `src/app/admin/register/page.tsx` (MODIFICAR)

Adicionar steps:
1. Informações do condomínio (existente)
2. Seleção de plano (NOVO)
3. Checkout Stripe (NOVO)
4. Confirmação (NOVO)

#### 3.2. API de Registro com Plano
**Arquivo:** `src/app/admin/register/actions.ts` (MODIFICAR)

```typescript
async function registerWithPlan(condoData, planId, billingPeriod)
  1. Criar condomínio
  2. Criar admin
  3. Criar sessão de checkout Stripe
  4. Retornar URL de checkout
```

### 4. Monitoramento de Uso

#### 4.1. Service de Tracking
**Arquivo:** `src/services/usage-tracking-service.ts` (NOVO)

```typescript
// Incrementar contadores ao criar recursos
async function trackApartmentCreated(condominiumId)
async function trackAdminCreated(condominiumId)
async function trackDeliveryCreated(condominiumId)

// Reset mensal
async function resetMonthlyCounters()
```

#### 4.2. Integrar nos API Routes
**Arquivos a modificar:**
- `src/app/admin/api/apartments/route.ts` - Chamar trackApartmentCreated
- `src/app/admin/api/deliveries/route.ts` - Chamar trackDeliveryCreated

#### 4.3. Cron Job para Reset Mensal
**Arquivo:** `src/app/api/cron/reset-usage/route.ts` (NOVO)

Configurar Vercel Cron ou similar para rodar dia 1 de cada mês.

### 5. Notificações de Billing

#### 5.1. Modificar Webhook Handler
**Arquivo:** `src/services/stripe-subscription-service.ts` (MODIFICAR)

Adicionar criação de notificações:
- `handleInvoicePaid` → Criar notificação INVOICE_PAID
- `handleInvoiceFailed` → Criar notificação INVOICE_FAILED
- Detectar assinatura expirando → SUBSCRIPTION_EXPIRING

#### 5.2. Background Job para Expiração
**Arquivo:** `src/app/api/cron/check-expiring-subscriptions/route.ts` (NOVO)

Verificar assinaturas que expiram em 7 dias:
- Criar notificação
- Enviar email

### 6. Página Pública de Checkout

#### 6.1. Endpoint Público de Checkout
**Arquivo:** `src/app/api/public/checkout/route.ts` (NOVO)

```typescript
POST /api/public/checkout
Body: { email, name, planId, billingPeriod }
- Criar condomínio temporário
- Criar checkout session
- Retornar URL
```

#### 6.2. Modificar Landing Page
**Arquivo:** `src/app/pricing/page.tsx` (MODIFICAR)

Adicionar botões de "Começar" que:
1. Abrem modal de cadastro
2. Redirecionam para Stripe Checkout
3. Após pagamento, completam registro

## Estrutura de Arquivos

### Novos Arquivos a Criar

```
src/
├── lib/
│   └── subscription-limits.ts              # Helper de verificação de limites
├── middleware/
│   └── subscription-check.ts               # Middleware de validação
├── services/
│   └── usage-tracking-service.ts           # Service de tracking de uso
├── components/
│   └── admin/
│       ├── UpgradePrompt.tsx               # Modal de upgrade
│       └── billing/
│           ├── PlanCard.tsx                # Card de plano atual
│           ├── UsageStats.tsx              # Estatísticas de uso
│           ├── InvoiceHistory.tsx          # Histórico de faturas
│           └── UpgradeOptions.tsx          # Opções de upgrade
├── app/
│   ├── admin/
│   │   ├── (dashboard)/
│   │   │   └── billing/
│   │   │       └── page.tsx                # Dashboard de billing
│   │   └── api/
│   │       └── billing/
│   │           └── route.ts                # API de billing para admin
│   └── api/
│       ├── public/
│       │   └── checkout/
│       │       └── route.ts                # Checkout público
│       └── cron/
│           ├── reset-usage/
│           │   └── route.ts                # Reset mensal de uso
│           └── check-expiring-subscriptions/
│               └── route.ts                # Verificar assinaturas expirando
```

### Arquivos a Modificar

```
src/
├── app/
│   ├── admin/
│   │   ├── register/
│   │   │   ├── page.tsx                    # Adicionar seleção de plano
│   │   │   └── actions.ts                  # Adicionar lógica de checkout
│   │   └── api/
│   │       ├── apartments/route.ts         # Adicionar verificação de limite
│   │       └── deliveries/route.ts         # Adicionar tracking de uso
│   └── pricing/
│       └── page.tsx                        # Adicionar botões de checkout
├── services/
│   └── stripe-subscription-service.ts      # Adicionar notificações
└── middleware.ts                           # Possível integração de checks
```

## Ordem de Implementação (Prioridade)

### Fase 1: Core Billing (Admin Dashboard) - ALTA PRIORIDADE
**Objetivo:** Admins podem visualizar e gerenciar assinatura

1. ✅ Criar `src/lib/subscription-limits.ts`
2. ✅ Criar `src/app/admin/api/billing/route.ts`
3. ✅ Criar `src/app/admin/(dashboard)/billing/page.tsx`
4. ✅ Criar componentes de billing em `src/components/admin/billing/`
5. ✅ Testar fluxo completo de visualização

**Critérios de Sucesso:**
- Admin consegue ver plano atual
- Admin consegue ver próxima cobrança
- Admin consegue acessar Stripe Portal
- Admin vê histórico de faturas

### Fase 2: Controle de Acesso por Plano - ALTA PRIORIDADE
**Objetivo:** Bloquear criação de recursos quando limite atingido

1. ✅ Implementar funções em `subscription-limits.ts`
2. ✅ Modificar `src/app/admin/api/apartments/route.ts`
3. ✅ Modificar `src/app/admin/api/deliveries/route.ts`
4. ✅ Criar `src/components/admin/UpgradePrompt.tsx`
5. ✅ Adicionar validação em formulários

**Critérios de Sucesso:**
- Criar apartamento bloqueado quando limite atingido
- Criar entrega bloqueada quando limite atingido
- Modal de upgrade exibido
- Erro 402 retornado na API

### Fase 3: Tracking de Uso - MÉDIA PRIORIDADE
**Objetivo:** Contadores de uso atualizados automaticamente

1. ✅ Criar `src/services/usage-tracking-service.ts`
2. ✅ Integrar tracking nas APIs de criação
3. ✅ Criar endpoint de reset mensal
4. ✅ Configurar cron job (Vercel ou similar)

**Critérios de Sucesso:**
- Contadores incrementam automaticamente
- Dashboard mostra uso correto
- Reset mensal funciona

### Fase 4: Notificações de Billing - MÉDIA PRIORIDADE
**Objetivo:** Usuários recebem notificações sobre pagamentos

1. ✅ Modificar webhooks para criar notificações
2. ✅ Criar job para detectar assinaturas expirando
3. ✅ Integrar com sistema de email existente

**Critérios de Sucesso:**
- Notificação criada quando fatura paga
- Notificação criada quando pagamento falha
- Email enviado 7 dias antes de expirar

### Fase 5: Onboarding com Plano - BAIXA PRIORIDADE
**Objetivo:** Novos clientes selecionam plano ao registrar

1. ✅ Modificar página de registro
2. ✅ Adicionar step de seleção de plano
3. ✅ Integrar com Stripe Checkout
4. ✅ Criar endpoint público de checkout

**Critérios de Sucesso:**
- Cliente escolhe plano ao registrar
- Redireciona para Stripe Checkout
- Após pagamento, condomínio é ativado

### Fase 6: Landing Page Checkout - BAIXA PRIORIDADE
**Objetivo:** Visitantes podem começar trial direto da landing

1. ✅ Adicionar botões de CTA na pricing page
2. ✅ Criar modal de cadastro rápido
3. ✅ Integrar com checkout público

**Critérios de Sucesso:**
- Botão "Começar" funciona
- Modal captura dados básicos
- Redireciona para checkout

## Dependências NPM

**Já instaladas:**
- ✅ `stripe` - SDK do Stripe
- ✅ `@stripe/stripe-js` - Stripe.js client-side

**Não há necessidade de instalar novas dependências.**

## Variáveis de Ambiente

**Já configuradas:**
```bash
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Novas (opcionais):**
```bash
# URL de retorno após checkout
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Cron secret para proteger endpoints
CRON_SECRET=random-secret-string
```

## Considerações de Segurança

### 1. Multi-Tenancy
**Crítico:** Todas as queries devem respeitar `condominiumId`
- ✅ Já implementado via `createTenantPrisma()`
- ⚠️ Verificar que billing APIs também usam tenant scoping

### 2. Webhook Signature
- ✅ Já validado em `src/app/api/webhooks/stripe/route.ts`
- ✅ Usa `stripe.webhooks.constructEvent()`

### 3. Autorização
- ✅ Master routes protegidas por `getMasterApiContext()`
- ⚠️ Admin billing routes devem verificar `condominiumId` do usuário
- ⚠️ Residents não podem acessar billing

### 4. Dados Sensíveis
- ✅ Não expor `stripeCustomerId` publicamente
- ✅ Não expor detalhes de payment methods
- ✅ Usar Stripe Portal para alterações sensíveis

## Testes Necessários

### 1. Testes de Integração Stripe
- [ ] Criar checkout session
- [ ] Processar webhooks (pagamento bem-sucedido)
- [ ] Processar webhooks (pagamento falho)
- [ ] Cancelar assinatura
- [ ] Alterar plano

### 2. Testes de Limites
- [ ] Bloquear criação de apartamento no limite
- [ ] Permitir criação abaixo do limite
- [ ] Upgrade libera limite

### 3. Testes de Uso
- [ ] Contador incrementa ao criar recurso
- [ ] Reset mensal zera contadores
- [ ] Dashboard exibe uso correto

### 4. Testes de Notificações
- [ ] Notificação criada ao pagar fatura
- [ ] Email enviado ao falhar pagamento
- [ ] Alerta de expiração enviado

## Estimativa de Esforço

| Fase | Complexidade | Tempo Estimado |
|------|--------------|----------------|
| Fase 1: Admin Dashboard | Média | 6-8 horas |
| Fase 2: Controle de Acesso | Alta | 8-10 horas |
| Fase 3: Tracking de Uso | Média | 4-6 horas |
| Fase 4: Notificações | Baixa | 3-4 horas |
| Fase 5: Onboarding | Média | 6-8 horas |
| Fase 6: Landing Checkout | Baixa | 2-3 horas |
| **TOTAL** | - | **29-39 horas** |

## Riscos e Mitigações

### Risco 1: Sincronização Stripe-DB
**Problema:** Webhooks podem falhar e dados ficarem dessincronizados

**Mitigação:**
- Implementar retry logic nos webhooks
- Background job para re-sync periódico
- Logs detalhados de webhooks

### Risco 2: Limits Racing Condition
**Problema:** Múltiplas criações simultâneas podem ultrapassar limite

**Mitigação:**
- Usar transações do Prisma
- Lock otimista com `@@unique` ou versioning
- Validar limite após criação e reverter se necessário

### Risco 3: Período de Trial/Graça
**Problema:** O que fazer quando assinatura expira mas há entregas pendentes?

**Mitigação:**
- Definir período de graça (7 dias)
- Modo "read-only" após expiração
- Notificar admin com urgência

### Risco 4: Migração de Planos
**Problema:** Mudança de plano pode afetar funcionalidades em uso

**Mitigação:**
- Downgrade só no próximo ciclo
- Avisar sobre perda de features
- Não deletar dados, apenas bloquear acesso

## Próximos Passos

1. **Revisar e aprovar plano** com o usuário
2. **Priorizar fases** (recomendo começar por Fase 1 e 2)
3. **Criar branch de feature** para desenvolvimento
4. **Implementar Fase 1** (Admin Billing Dashboard)
5. **Testar com condomínio de teste** no Stripe Test Mode
6. **Deploy incremental** de cada fase

## Perguntas para o Usuário

1. **Priorização:** Qual fase é mais urgente? (Recomendo Fase 1 e 2)
2. **Trial:** Quantos dias de trial gratuito? (Padrão: 7 dias)
3. **Período de Graça:** Quantos dias após expiração? (Padrão: 7 dias)
4. **Modo Read-Only:** Após expiração, bloquear totalmente ou permitir visualização?
5. **Downgrade:** Permitir downgrade imediato ou só no próximo ciclo?
6. **Features Pagas:** Quais features específicas devem ser bloqueadas por plano?
   - Analytics avançado?
   - Notificações SMS?
   - API access?
   - Integrações?

---

## 📝 Plano Específico: Checkout Direto na Página /pricing

**Status:** 🎯 PRONTO PARA IMPLEMENTAÇÃO
**Prioridade:** 🔥 ALTA (Bug crítico de UX)
**Estimativa:** 2-3 horas

### Problema Atual

A página `/pricing` usa `PricingTable` que APENAS navega para `/admin/register?plan=xxx&period=xxx`, **mesmo quando o usuário já está logado**. Isso força usuários autenticados a passarem pelo fluxo de registro novamente.

**Arquivo afetado:** `src/components/pricing/PricingTable.tsx` (linhas 43-50)

### Comportamento Desejado

1. ✅ **Usuário logado**: Clica em plano → checkout direto para Stripe
2. ✅ **Usuário não logado**: Clica em plano → redirecionar para `/admin/register` com plano pré-selecionado

### Comportamento Funcional de Referência

**Arquivo:** `src/app/admin/register/page.tsx` (linhas 101-165)

```typescript
// ✅ Checkout funcional:
// 1. Cria conta e condomínio
// 2. Chama POST /api/admin/checkout/create
// 3. Redireciona para Stripe checkout
const checkoutResponse = await fetch('/api/admin/checkout/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    planId: selectedPlanId,
    billingPeriod: selectedBillingPeriod,
    mode: 'subscription',
  }),
});
```

### API Existente

- **POST `/api/admin/checkout/create`** - Cria sessão de checkout
- Requer autenticação via Supabase
- Retorna: `{ sessionId, url }` onde `url` é o checkout do Stripe

---

## 🚀 Implementação: Modificar PricingTable.tsx

**Arquivo:** `condomtrack/src/components/pricing/PricingTable.tsx`

### Passo 1: Adicionar Imports

```typescript
import { useState, useEffect } from 'react';  // ✅ ADICIONAR
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';  // ✅ ADICIONAR
import { PricingCard } from './PricingCard';
import { BillingPeriodToggle, type BillingPeriod } from './BillingPeriodToggle';
import { FeatureComparison } from './FeatureComparison';
import { cn } from '@/lib/utils';
// Opcional: import { Loader2 } from 'lucide-react'; para adicionar spinner no botão
```

### Passo 2: Adicionar Estados

```typescript
export function PricingTable({
  plans,
  onSelectPlan,
  showComparison = true,
  currentPlanId,
  registerPath = '/admin/register',
  className,
}: PricingTableProps) {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('monthly');
  const router = useRouter();

  // ✅ ADICIONAR: Estados para autenticação
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
```

### Passo 3: Verificar Autenticação ao Carregar

```typescript
  // ✅ ADICIONAR: Verificar autenticação
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        setIsAuthenticated(!!user);
      } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        setIsAuthenticated(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, []);
```

### Passo 4: Modificar handleSelectPlan para Checkout Direto

```typescript
  // ✅ MODIFICAR: handleSelectPlan para fazer checkout direto
  const handleSelectPlan = async (planId: string) => {
    // Usar callback customizado se fornecido
    if (onSelectPlan) {
      onSelectPlan(planId, billingPeriod);
      return;
    }

    // Se ainda está verificando autenticação, aguarda
    if (isCheckingAuth) {
      return;
    }

    // Se autenticado → checkout direto
    if (isAuthenticated) {
      setIsLoading(true);
      try {
        const response = await fetch('/api/admin/checkout/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            planId,
            billingPeriod,
            mode: 'subscription',
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erro ao criar checkout');
        }

        const data = await response.json();

        if (data.url) {
          // Redirecionar para Stripe checkout
          window.location.href = data.url;
        } else {
          throw new Error('URL de checkout não retornada');
        }
      } catch (error) {
        console.error('Erro ao fazer checkout:', error);
        alert(error instanceof Error ? error.message : 'Erro ao criar checkout. Tente novamente.');
      } finally {
        setIsLoading(false);
      }
    } else {
      // Se não autenticado → redirecionar para registro com plano pré-selecionado
      router.push(`${registerPath}?plan=${planId}&period=${billingPeriod}`);
    }
  };
```

### Passo 5: Atualizar PricingCard com Loading e Disabled

```typescript
          return (
            <PricingCard
              key={plan.id}
              name={plan.name}
              description={plan.description}
              monthlyPrice={plan.monthlyPrice}
              semiannualPrice={plan.semiannualPrice}
              annualPrice={plan.annualPrice}
              billingPeriod={billingPeriod}
              features={plan.features}
              maxApartments={plan.maxApartments}
              maxAdmins={plan.maxAdmins}
              isRecommended={isRecommended}
              isPopular={plan.isPopular ?? isRecommended}
              onSelect={() => handleSelectPlan(plan.id)}
              disabled={isLoading || isCheckingAuth}  // ✅ ADICIONAR
              ctaText={
                isLoading  // ✅ MODIFICAR
                  ? 'Processando...'
                  : isCurrentPlan
                  ? 'Plano Atual'
                  : billingPeriod === 'monthly'
                  ? 'Começar Trial Grátis'
                  : billingPeriod === 'semiannual'
                  ? 'Assinar Agora (6 meses)'
                  : 'Assinar Agora (12 meses)'
              }
            />
          );
```

### Passo 6: Atualizar Props do PricingCard

**Arquivo:** `condomtrack/src/components/pricing/PricingCard.tsx`

**Verificação:** A prop `disabled` NÃO existe atualmente, precisa ser adicionada.

**Modificação necessária em PricingCard.tsx:**

```typescript
// 1. Adicionar prop disabled na interface
export interface PricingCardProps {
  name: string;
  description: string;
  monthlyPrice: number;
  semiannualPrice?: number | null;
  annualPrice: number;
  billingPeriod: BillingPeriod;
  features: string[];
  maxApartments: number;
  maxAdmins: number;
  isRecommended?: boolean;
  isPopular?: boolean;
  onSelect: () => void;
  ctaText?: string;
  className?: string;
  disabled?: boolean;  // ✅ ADICIONAR
}

// 2. Adicionar disabled na desestruturação
export function PricingCard({
  name,
  description,
  monthlyPrice,
  semiannualPrice,
  annualPrice,
  billingPeriod,
  features,
  maxApartments,
  maxAdmins,
  isRecommended = false,
  isPopular = false,
  onSelect,
  ctaText = 'Começar Trial Grátis',
  className,
  disabled = false,  // ✅ ADICIONAR
}: PricingCardProps) {
  // ... resto do código continua igual

// 3. No Button (linha ~158-163), adicionar prop disabled
      <CardFooter>
        <Button
          onClick={onSelect}
          className="w-full"
          variant={isRecommended ? 'default' : 'outline'}
          size="lg"
          disabled={disabled}  // ✅ ADICIONAR
        >
          {ctaText}
        </Button>
      </CardFooter>
```

---

## ⚠️ Tratamento de Edge Cases

### Caso 1: Usuário Com Subscription Ativa

**Comportamento Atual:** Checkout normal pode causar confusão

**Solução Recomendada:** Verificar se tem subscription e usar API de upgrade:

```typescript
// Antes de chamar checkout/create, verificar se tem subscription
const subscriptionCheck = await fetch('/api/admin/subscription');
if (subscriptionCheck.ok) {
  const subData = await subscriptionCheck.json();
  if (subData.subscription && subData.subscription.status === 'ACTIVE') {
    // Usar API de upgrade em vez de checkout/create
    const upgradeResponse = await fetch('/api/admin/billing/upgrade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId, billingPeriod }),
    });

    if (!upgradeResponse.ok) {
      const errorData = await upgradeResponse.json();
      throw new Error(errorData.error || 'Erro ao criar upgrade');
    }

    const upgradeData = await upgradeResponse.json();

    if (upgradeData.checkoutUrl) {
      window.location.href = upgradeData.checkoutUrl;
    } else if (upgradeData.success) {
      alert('Upgrade realizado com sucesso!');
      router.refresh();
    }
    return;
  }
}
```

### Caso 2: Usuário Sem Condominium

**Erro da API:** 404 "Administrador não encontrado"

**Tratamento:**

```typescript
if (errorData.error === 'Administrador não encontrado') {
  // Redirecionar para completar registro
  router.push('/admin/complete-registration?plan=' + planId + '&period=' + billingPeriod);
  return;
}
```

### Caso 3: Sessão Expirada

**Erro da API:** 401 "Não autenticado"

**Tratamento:**

```typescript
if (response.status === 401) {
  // Sessão expirada, atualizar estado e redirecionar
  setIsAuthenticated(false);
  router.push(`${registerPath}?plan=${planId}&period=${billingPeriod}`);
  return;
}
```

### Caso 4: Token Expirado mas Cookie Válido

**Comportamento:** Client-side acha que está autenticado, mas API rejeita

**Tratamento:** Já coberto pelo tratamento de 401 acima

---

## 📊 Fluxograma da Nova Lógica

```
Usuário clica em plano
         ↓
   Está verificando autenticação?
   ├─ SIM → Retornar (esperar check)
   └─ NÃO → Está autenticado?
              ├─ NÃO → Redirecionar para /admin/register?plan=xxx&period=xxx
              └─ SIM → Verificar se tem subscription ativa
                         ├─ SIM → Chamar POST /api/admin/billing/upgrade
                         │         ↓
                         │      Response OK?
                         │      ├─ NÃO → Mostrar alert de erro
                         │      └─ SIM → Redirecionar para Stripe ou refresh
                         └─ NÃO → Chamar POST /api/admin/checkout/create
                                   ↓
                                Response OK?
                                ├─ NÃO → Mostrar alert de erro
                                └─ SIM → Redirecionar para Stripe URL
```

---

## ✅ Critérios de Sucesso

1. ✅ Usuários logados conseguem fazer checkout direto
2. ✅ Usuários não logados são redirecionados para registro
3. ✅ Loading states são exibidos corretamente ("Processando...")
4. ✅ Erros são tratados e mostrados ao usuário via alert
5. ✅ UX é consistente com o fluxo de registro existente
6. ✅ Não há regressão em funcionalidades existentes

---

## 🧪 Cenários de Teste

| Cenário | Comportamento Esperado |
|---------|----------------------|
| Usuário não logado clica em plano | Redireciona para `/admin/register?plan=xxx&period=xxx` |
| Usuário logado sem subscription clica | Redireciona para Stripe checkout |
| Usuário logado com subscription clica | Chama API de upgrade ou redireciona para `/admin/billing/upgrade` |
| Usuário logado sem condominium clica | Redireciona para `/admin/complete-registration` |
| Sessão expirada durante clique | Trata 401, atualiza estado e redireciona para registro |
| Erro de API genérico | Mostra alert de erro, mantém usuário na página |

---

## 📁 Arquivos a Modificar

```
condomtrack/
└── src/
    └── components/
        └── pricing/
            ├── PricingTable.tsx        ⭐ MODIFICAR PRINCIPAL
            └── PricingCard.tsx         ⭐ ADICIONAR PROP disabled (se necessário)
```

---

## 🚀 Ordem de Implementação

1. ✅ Adicionar imports e estados em `PricingTable.tsx`
2. ✅ Implementar verificação de autenticação (useEffect)
3. ✅ Modificar `handleSelectPlan` para checkout direto
4. ✅ Adicionar tratamento de erros (401, 404, genéricos)
5. ✅ Atualizar `PricingCard` com prop disabled (se necessário)
6. ✅ Testar manualmente todos os cenários
7. ✅ (Opcional) Implementar verificação de subscription ativa para usar API de upgrade

---

## 🔍 Considerações Técnicas

### Componente Client-Side vs Server-Side

`PricingTable` já é um client component (`'use client'`), então não há problema em adicionar lógica de autenticação.

### SSR vs CSR

A página `/pricing/page.tsx` é um server component que passa dados para `PricingTable`. As alterações propostas são 100% client-side, sem impacto no SSR.

### Performance

Verificação de autenticação acontece apenas uma vez ao carregar o componente (`useEffect`), sem impacto significativo na performance.

### Segurança

- Verificação client-side é apenas para UX
- API `/api/admin/checkout/create` verifica autenticação no server-side
- Não é possível forçar checkout sem estar autenticado

---

## 📝 Resumo

Este plano resolve o problema de UX onde usuários logados são forçados a passar pelo fluxo de registro novamente. A implementação:

- ✅ Reutiliza APIs existentes
- ✅ Adiciona < 50 linhas de código
- ✅ Trata edge cases importantes
- ✅ Mantém compatibilidade com `onSelectPlan` callback
- ✅ Pode ser testada e implementada em 2-3 horas

---

## Arquivos Críticos para Implementação

### 1. Schema do Banco
**Arquivo:** `C:\Users\ksinh\Documents\TRABALHOS 2026\CLAUDE\condomtrack\prisma\schema.prisma`
**Razão:** Já contém todos os modelos necessários (Subscription, SubscriptionPlan, Invoice, UsageHistory)

### 2. Serviço Stripe
**Arquivo:** `C:\Users\ksinh\Documents\TRABALHOS 2026\CLAUDE\condomtrack\src\services\stripe-subscription-service.ts`
**Razão:** Core da lógica de assinaturas, precisa ser estendido com notificações

### 3. Webhook Handler
**Arquivo:** `C:\Users\ksinh\Documents\TRABALHOS 2026\CLAUDE\condomtrack\src\app\api\webhooks\stripe\route.ts`
**Razão:** Processa eventos do Stripe, precisa criar notificações

### 4. Middleware
**Arquivo:** `C:\Users\ksinh\Documents\TRABALHOS 2026\CLAUDE\condomtrack\src\middleware.ts`
**Razão:** Pode ser usado para injetar contexto de subscription

### 5. Tenant Prisma
**Arquivo:** `C:\Users\ksinh\Documents\TRABALHOS 2026\CLAUDE\condomtrack\src\lib\prisma.ts`
**Razão:** Padrão de multi-tenancy que deve ser seguido em billing APIs

### 6. PricingTable (ALVO PRINCIPAL)
**Arquivo:** `C:\Users\ksinh\Documents\TRABALHOS 2026\CLAUDE\condomtrack\src\components\pricing\PricingTable.tsx`
**Razão:** Componente que precisa ser modificado para implementar checkout direto
