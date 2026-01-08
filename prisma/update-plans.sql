-- Atualizar nomes e preços dos planos
-- Basic: R$49,90 | Pro: R$99,90 | Enterprise: R$199,90

-- Passo 1: Renomear para nomes temporários para evitar conflito de unique constraint
UPDATE "subscription_plans"
SET "name" = 'TEMP_BASIC', "updatedAt" = NOW()
WHERE "name" = 'Plano Básico' OR "displayOrder" = 1;

UPDATE "subscription_plans"
SET "name" = 'TEMP_PRO', "updatedAt" = NOW()
WHERE "name" = 'Plano Profissional' OR "displayOrder" = 2;

UPDATE "subscription_plans"
SET "name" = 'TEMP_ENTERPRISE', "updatedAt" = NOW()
WHERE "name" = 'Plano Enterprise' OR "displayOrder" = 3;

-- Passo 2: Atualizar para nomes finais e preços
UPDATE "subscription_plans"
SET
  "name" = 'Basic',
  "monthlyPrice" = 49.90,
  "annualPrice" = 499.00,
  "semiannualPrice" = 269.00,
  "updatedAt" = NOW()
WHERE "name" = 'TEMP_BASIC';

UPDATE "subscription_plans"
SET
  "name" = 'Pro',
  "monthlyPrice" = 99.90,
  "annualPrice" = 999.00,
  "semiannualPrice" = 539.00,
  "updatedAt" = NOW()
WHERE "name" = 'TEMP_PRO';

UPDATE "subscription_plans"
SET
  "name" = 'Enterprise',
  "monthlyPrice" = 199.90,
  "annualPrice" = 1999.00,
  "semiannualPrice" = 1079.00,
  "updatedAt" = NOW()
WHERE "name" = 'TEMP_ENTERPRISE';
