# Configuração de Variáveis de Ambiente - Vercel

## 🔑 **VARIÁVEIS OBRIGATÓRIAS**

Configure estas variáveis no Vercel Dashboard:
**Settings → Environment Variables**

### **1. Database**
```
DATABASE_URL
```
**Valor:**
```
postgresql://postgres:Frajola%40212@db.ymwkhihsvkrxqqbizpbm.supabase.co:5432/postgres?sslmode=require
```
**Ambientes:** Production, Preview, Development

---

### **2. Supabase URL**
```
NEXT_PUBLIC_SUPABASE_URL
```
**Valor:**
```
https://ymwkhihsvkrxqqbizpbm.supabase.co
```
**Ambientes:** Production, Preview, Development

---

### **3. Supabase Anon Key**
```
NEXT_PUBLIC_SUPABASE_ANON_KEY
```
**Valor:**
```
sb_publishable_ffHDS1A57LlLW4hE8YE6Wg_2My2Orz7
```
**Ambientes:** Production, Preview, Development

---

### **4. OpenRouter API Key (Smart Scan)**
```
OPENROUTER_API_KEY
```
**Valor:**
```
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
```
(Ou sua chave atualizada da OpenRouter)

**Ambientes:** Production, Preview, Development

---

### **5. JWT Secret**
```
JWT_SECRET
```
**Valor para Produção (GERAR NOVO):**
```bash
# Execute no terminal para gerar:
openssl rand -base64 32
```
**Valor temporário (use apenas para testar):**
```
dev-secret-change-in-production-a1b2c3d4e5f6g7h8i9j0
```
**Ambientes:** Production, Preview, Development

---

### **5. JWT Refresh Secret**
```
JWT_REFRESH_SECRET
```
**Valor para Produção (GERAR NOVO):**
```bash
# Execute no terminal para gerar:
openssl rand -base64 32
```
**Valor temporário (use apenas para testar):**
```
dev-refresh-secret-change-in-production-x1y2z3a4b5c6
```
**Ambientes:** Production, Preview, Development

---

### **6. App URL**
```
NEXT_PUBLIC_APP_URL
```
**Valor para Production:**
```
https://SEU-PROJETO.vercel.app
```
(Substitua SEU-PROJETO pelo nome do seu projeto na Vercel)

**Valor para Preview:**
```
https://$VERCEL_URL
```

**Valor para Development:**
```
http://localhost:3000
```

---

## 🔧 **VARIÁVEIS OPCIONAIS**

Estas podem ser configuradas depois:

### **Email (SMTP) - Para recuperação de senha**
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=CondomTrack <noreply@condomtrack.com>
```

### **File Upload**
```
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/png,image/jpeg,application/pdf
NEXT_PUBLIC_MAX_UPLOAD_SIZE=5242880
```

### **Rate Limiting**
```
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### **Node Environment**
```
NODE_ENV=production
```
(A Vercel já configura automaticamente)

---

## 📝 **PASSO A PASSO NA VERCEL**

### **Método 1: Via Dashboard (Recomendado)**

1. Acesse: https://vercel.com/dashboard
2. Clique no seu projeto **chegouentrega**
3. Vá em **Settings** → **Environment Variables**
4. Para cada variável:
   - Clique em **"Add New"**
   - Cole o **Nome** (ex: DATABASE_URL)
   - Cole o **Valor**
   - Selecione os **Ambientes**: Production, Preview, Development
   - Clique em **"Save"**

### **Método 2: Via Vercel CLI**

```bash
# Instalar Vercel CLI (se ainda não tiver)
npm i -g vercel

# Login
vercel login

# Navegar até o projeto
cd "C:\Users\ksinh\Documents\TRABALHOS 2026\CLAUDE\condomtrack"

# Adicionar variáveis (uma por vez)
vercel env add DATABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add JWT_SECRET production
vercel env add JWT_REFRESH_SECRET production
vercel env add NEXT_PUBLIC_APP_URL production
```

---

## ⚠️ **IMPORTANTE**

### **Segurança dos Secrets em Produção:**

Os valores de `JWT_SECRET` e `JWT_REFRESH_SECRET` fornecidos são apenas para DESENVOLVIMENTO. Para produção, você DEVE gerar novos valores:

**No Windows (PowerShell):**
```powershell
# Para JWT_SECRET
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# Para JWT_REFRESH_SECRET
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

**No Windows (Git Bash) ou Linux/Mac:**
```bash
# Para JWT_SECRET
openssl rand -base64 32

# Para JWT_REFRESH_SECRET
openssl rand -base64 32
```

### **Diferença entre Ambientes:**

- **Production**: Usado quando você faz deploy da branch `main`
- **Preview**: Usado para Pull Requests e branches de feature
- **Development**: Usado quando roda `vercel dev` localmente

**Recomendação:** Configure TODAS as variáveis obrigatórias para os 3 ambientes.

---

## 🔍 **Verificar se Está Configurado Corretamente**

Após configurar, você pode verificar:

1. **Via Dashboard:**
   - Settings → Environment Variables
   - Você deve ver todas as 6 variáveis obrigatórias listadas

2. **Via CLI:**
   ```bash
   vercel env ls
   ```

---

## 🚀 **Após Configurar**

1. **Fazer Redeploy:**
   - Dashboard → Deployments → (último deploy) → "Redeploy"
   - OU fazer push de um novo commit

2. **Verificar Build:**
   - Dashboard → Deployments → Ver logs
   - Build deve passar sem erros

3. **Testar a Aplicação:**
   - Acessar a URL do projeto
   - Testar registro/login

---

## 🆘 **Erros Comuns**

### **1. "Error: No DATABASE_URL environment variable"**
**Solução:** Adicionar `DATABASE_URL` nas variáveis de ambiente

### **2. "Error: Invalid Supabase credentials"**
**Solução:** Verificar se `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` estão corretos

### **3. Build passa mas aplicação não funciona**
**Solução:** Verificar se todas as variáveis `NEXT_PUBLIC_*` estão configuradas (elas são expostas ao browser)

### **4. "Middleware error: x-condominium-id not found"**
**Solução:** Verificar se o Prisma consegue conectar ao banco (DATABASE_URL correto)

---

## 📋 **Checklist Final**

Antes de fazer deploy, verifique:

- [ ] `DATABASE_URL` configurado
- [ ] `NEXT_PUBLIC_SUPABASE_URL` configurado
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` configurado
- [ ] `JWT_SECRET` configurado
- [ ] `JWT_REFRESH_SECRET` configurado
- [ ] `NEXT_PUBLIC_APP_URL` configurado
- [ ] `OPENROUTER_API_KEY` configurado
- [ ] Todas as variáveis aplicadas aos 3 ambientes (Production, Preview, Development)
- [ ] Redeploy feito após configurar variáveis
- [ ] Build passou sem erros
- [ ] Aplicação testada e funcionando

---

## 🎯 **Valores Completos (Copiar e Colar)**

Para facilitar, aqui estão todas as variáveis formatadas:

```bash
# OBRIGATÓRIAS
DATABASE_URL=postgresql://postgres:Frajola%40212@db.ymwkhihsvkrxqqbizpbm.supabase.co:5432/postgres?sslmode=require
NEXT_PUBLIC_SUPABASE_URL=https://ymwkhihsvkrxqqbizpbm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ffHDS1A57LlLW4hE8YE6Wg_2My2Orz7
JWT_SECRET=dev-secret-change-in-production-a1b2c3d4e5f6g7h8i9j0
JWT_REFRESH_SECRET=dev-refresh-secret-change-in-production-x1y2z3a4b5c6
NEXT_PUBLIC_APP_URL=https://SEU-PROJETO.vercel.app

# OPCIONAIS (configurar depois)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/png,image/jpeg,application/pdf
NEXT_PUBLIC_MAX_UPLOAD_SIZE=5242880
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Lembre-se de substituir:**
- `SEU-PROJETO` pela URL real do seu projeto na Vercel
- `JWT_SECRET` e `JWT_REFRESH_SECRET` por valores gerados com `openssl rand -base64 32`
