# 🚀 Guia de Deploy na Vercel - Solução de Erros

## ⚠️ Problema Identificado

O deploy estava falando porque faltavam **variáveis de ambiente obrigatórias** configuradas na Vercel.

## ✅ Solução Implementada

### 1. Código Tornado Mais Robusto

**Mudanças realizadas:**
- ✅ Supabase Service Role Key agora é **OPCIONAL**
- ✅ Criação de usuários Supabase é feita apenas se a key estiver configurada
- ✅ Sistema funciona normalmente sem Supabase admin (usando apenas access codes)
- ✅ Tratamento de erros aprimorado para não quebrar o build

### 2. Variáveis de Ambiente Necessárias

#### 📋 OBRIGATÓRIAS (Sem estas o deploy falha)

```env
# Database
DATABASE_URL="postgresql://..."

# JWT
JWT_SECRET="seu-secret-aqui"
JWT_REFRESH_SECRET="seu-refresh-secret-aqui"

# Resend Email
RESEND_API_KEY="re_SuaKeyAqui"
RESEND_FROM="Chegou Entrega <noreply@seudominio.com>"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://xxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="sua-anon-key"

# App
NEXT_PUBLIC_APP_URL="https://seuapp.vercel.app"
```

#### 🔧 OPCIONAIS (Sistema funciona sem estas)

```env
# Apenas se quiser criar usuários Supabase automaticamente
SUPABASE_SERVICE_ROLE_KEY="sua-service-role-key"
```

## 📝 Passo a Passo para Configurar na Vercel

### Opção 1: Via Dashboard (Recomendado)

1. **Acesse:** https://vercel.com/dashboard
2. **Selecione seu projeto:** `chegouentrega`
3. **Vá para:** Settings > Environment Variables
4. **Adicione cada variável:**

```
Nome: DATABASE_URL
Valor: postgresql://postgres:SUA_SENHA@db.xxxxx.supabase.co:5432/postgres?sslmode=require
Ambientes: ✓ Production ✓ Preview ✓ Development
```

Repita para todas as variáveis obrigatórias acima.

### Opção 2: Via CLI

```bash
# Instale a Vercel CLI
npm i -g vercel

# Faça login
vercel login

# Configure as variáveis
vercel env add DATABASE_URL production
# Cole o valor quando solicitado

# Repita para cada variável
vercel env add JWT_SECRET production
vercel env add RESEND_API_KEY production
# ... etc
```

### Opção 3: Via .env no Repositório (NÃO RECOMENDADO)

⚠️ **NUNCA** commite o arquivo `.env` com valores reais!

## 🔐 Como Obter Cada Variável

### DATABASE_URL
1. Acesse: https://supabase.com/dashboard
2. Selecione seu projeto
3. Settings > Database > Connection String
4. Copie a "URI" e substitua `[YOUR-PASSWORD]` pela sua senha

### JWT_SECRET e JWT_REFRESH_SECRET
```bash
# Linux/Mac
openssl rand -base64 32

# Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### RESEND_API_KEY
1. Acesse: https://resend.com/api-keys
2. Clique em "Create API Key"
3. Copie a key (começa com `re_`)

### NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
1. Acesse: https://supabase.com/dashboard
2. Selecione seu projeto
3. Settings > API
4. Copie "Project URL" e "anon public"

### SUPABASE_SERVICE_ROLE_KEY (Opcional)
1. Mesmo lugar que acima
2. Settings > API
3. Copie "service_role" ⚠️ **SECRETA!**

## 🚀 Deploy Após Configuração

### Método 1: Redeploy Automático
1. Vá para: Vercel Dashboard > Seu Projeto > Deployments
2. Clique nos "..." do último deployment
3. Clique em "Redeploy"
4. ✓ Use existing Build Cache (opcional)
5. Clique em "Redeploy"

### Método 2: Push no GitHub
```bash
git add .
git commit -m "fix: configuração de variáveis de ambiente"
git push origin main
```

## ✅ Checklist de Configuração

- [ ] Todas as variáveis OBRIGATÓRIAS configuradas na Vercel
- [ ] DATABASE_URL aponta para o banco correto
- [ ] RESEND_API_KEY é válida
- [ ] NEXT_PUBLIC_APP_URL está correto (URL do Vercel)
- [ ] JWT_SECRET e JWT_REFRESH_SECRET são diferentes
- [ ] Supabase URLs estão corretas
- [ ] Redeploy feito

## 🐛 Troubleshooting

### Erro: "Missing environment variable DATABASE_URL"
**Solução:** Adicione DATABASE_URL nas variáveis de ambiente da Vercel

### Erro: "Prisma Client validation error"
**Solução:**
```bash
# Na Vercel, o comando de build já roda prisma generate
# Certifique-se que DATABASE_URL está configurado
```

### Erro: "RESEND_API_KEY is undefined"
**Solução:** Adicione RESEND_API_KEY nas variáveis de ambiente

### Build bem-sucedido mas emails não enviam
**Possíveis causas:**
1. RESEND_API_KEY inválida
2. RESEND_FROM com domínio não verificado
3. Rate limit do Resend excedido (tier gratuito)

**Solução:**
- Verifique a key em https://resend.com/api-keys
- Use `onboarding@resend.dev` para testes
- Verifique os logs: `vercel logs`

### Supabase auth não funciona
**Solução:**
- Verifique NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
- Se usar service role: adicione SUPABASE_SERVICE_ROLE_KEY
- O sistema funciona SEM service role (usando apenas access codes)

## 📊 Verificar Status do Deploy

```bash
# Via CLI
vercel logs

# Ou acesse o dashboard
https://vercel.com/seu-usuario/chegouentrega/deployments
```

## 🎯 Próximos Passos

Após configurar tudo:
1. ✅ Teste o login de admin
2. ✅ Cadastre um apartamento
3. ✅ Registre uma entrega
4. ✅ Verifique se o email foi enviado
5. ✅ Teste o login do morador
6. ✅ Teste o scanner de QR Code

---

**Dica:** Mantenha um backup das suas variáveis de ambiente em um gerenciador de senhas seguro!
