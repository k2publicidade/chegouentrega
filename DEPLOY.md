# Guia de Deploy na Vercel - CondomTrack

Este guia fornece instruções passo a passo para fazer deploy do CondomTrack na Vercel.

## Pré-requisitos

1. **Conta na Vercel**: Crie uma conta em [vercel.com](https://vercel.com)
2. **Projeto Supabase**: Tenha um projeto Supabase configurado
3. **Repositório Git**: Código versionado no GitHub, GitLab ou Bitbucket

## Passo 1: Preparar o Banco de Dados

### 1.1 Configurar PostgreSQL no Supabase

1. Acesse seu projeto no [Supabase Dashboard](https://app.supabase.com)
2. Vá para **Project Settings** > **Database**
3. Copie a **Connection String (URI)** - você precisará dela

### 1.2 Executar Migrações do Prisma

Você pode executar as migrações de duas formas:

**Opção A: Localmente (Recomendado)**
```bash
# Configure o DATABASE_URL no seu .env local
npm run prisma:migrate

# Ou manualmente
npx prisma migrate deploy
```

**Opção B: Via Supabase SQL Editor**
1. Vá para **SQL Editor** no Supabase
2. Execute os scripts SQL das migrações em `prisma/migrations/`

## Passo 2: Configurar Variáveis de Ambiente na Vercel

### 2.1 Obter Credenciais do Supabase

No [Supabase Dashboard](https://app.supabase.com):
1. Vá para **Project Settings** > **API**
2. Copie:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon/public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

### 2.2 Gerar JWT Secrets

Execute no terminal:
```bash
# Para JWT_SECRET
openssl rand -base64 32

# Para JWT_REFRESH_SECRET
openssl rand -base64 32
```Faça 

### 2.3 Adicionar Variáveis na Vercel

No [Vercel Dashboard](https://vercel.com):

1. Vá para seu projeto > **Settings** > **Environment Variables**
2. Adicione as seguintes variáveis:

| Variável | Valor | Ambiente |
|----------|-------|----------|
| `DATABASE_URL` | String de conexão PostgreSQL do Supabase | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anon do Supabase | Production, Preview, Development |
| `JWT_SECRET` | Segredo gerado (32 caracteres base64) | Production, Preview, Development |
| `JWT_REFRESH_SECRET` | Segredo gerado (32 caracteres base64) | Production, Preview, Development |
| `NEXT_PUBLIC_APP_URL` | URL do seu domínio (ex: https://seu-app.vercel.app) | Production |
| `NEXT_PUBLIC_APP_URL` | URL de preview | Preview |
| `NEXT_PUBLIC_APP_URL` | http://localhost:3000 | Development |

**Variáveis Opcionais (SMTP para recuperação de senha):**

| Variável | Valor | Ambiente |
|----------|-------|----------|
| `SMTP_HOST` | smtp.gmail.com | Production |
| `SMTP_PORT` | 587 | Production |
| `SMTP_SECURE` | false | Production |
| `SMTP_USER` | seu-email@gmail.com | Production |
| `SMTP_PASSWORD` | senha-de-app-do-gmail | Production |
| `SMTP_FROM` | "CondomTrack <noreply@condomtrack.com>" | Production |

## Passo 3: Deploy

### 3.1 Deploy via Git (Recomendado)

1. Faça push do código para seu repositório Git
2. No [Vercel Dashboard](https://vercel.com):
   - Clique em **Add New** > **Project**
   - Importe seu repositório
   - Configure:
     - **Framework Preset**: Next.js
     - **Build Command**: `prisma generate && next build` (já configurado no vercel.json)
     - **Output Directory**: `.next`
   - Clique em **Deploy**

### 3.2 Deploy via Vercel CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

## Passo 4: Configurações Pós-Deploy

### 4.1 Configurar Domínio Customizado (Opcional)

1. Vá para **Settings** > **Domains**
2. Adicione seu domínio personalizado
3. Configure DNS conforme instruções

### 4.2 Configurar Redirect URLs no Supabase

No [Supabase Dashboard](https://app.supabase.com):

1. Vá para **Authentication** > **URL Configuration**
2. Adicione suas URLs de redirect:
   - `https://seu-dominio.vercel.app/admin/login`
   - `https://seu-dominio.vercel.app/resident/login`
   - `http://localhost:3000/admin/login` (para desenvolvimento)

### 4.3 Testar o Deploy

1. Acesse `https://seu-app.vercel.app/admin/register`
2. Crie o primeiro condomínio e administrador
3. Faça login em `/admin/login`
4. Verifique se todas as funcionalidades estão operando

## Passo 5: Monitoramento e Logs

### 5.1 Logs da Vercel

- Acesse **Deployments** > Clique no deployment > **Functions**
- Visualize logs em tempo real

### 5.2 Logs do Prisma

- Configurado para mostrar queries em desenvolvimento
- Em produção, apenas erros são logados

## Problemas Comuns

### 1. Erro de Conexão com Banco de Dados

**Erro**: `Can't reach database server`

**Solução**:
- Verifique se o `DATABASE_URL` está correto
- Confirme que as migrações foram executadas
- Verifique se o IP da Vercel tem acesso ao PostgreSQL

### 2. Erro 500 no Login

**Erro**: Internal Server Error

**Solução**:
- Verifique logs na Vercel
- Confirme que `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` estão configurados
- Verifique se as tabelas do Prisma existem no banco

### 3. Redirect Loop

**Erro**: Redirecionamento infinito

**Solução**:
- Verifique se o middleware está funcionando corretamente
- Confirme que os headers `x-condominium-id`, `x-user-id`, `x-user-role` estão sendo injetados
- Verifique se o usuário tem registro na tabela `administrators` ou `residents`

### 4. Build Failed

**Erro**: Build process failed

**Solução**:
```bash
# Limpar cache e rebuildar
npm run build

# Verificar tipos TypeScript
npx tsc --noEmit

# Regenerar Prisma Client
npx prisma generate
```

## Otimizações para Produção

### 1. Configurar Caching

No `next.config.js`:
```javascript
module.exports = {
  swcMinify: true,
  compress: true,
  // ... outras configurações
}
```

### 2. Configurar ISR (Incremental Static Regeneration)

Para páginas que podem ser cached:
```typescript
export const revalidate = 3600; // Revalidar a cada 1 hora
```

### 3. Otimizar Imagens

- Todas as imagens já estão configuradas para usar Next.js Image
- Considere usar CDN para assets estáticos

## Backup e Recuperação

### Backup do Banco de Dados

```bash
# Via Supabase CLI
supabase db dump -f backup.sql

# Ou via pg_dump diretamente
pg_dump $DATABASE_URL > backup.sql
```

### Restaurar Backup

```bash
psql $DATABASE_URL < backup.sql
```

## Suporte

Para problemas ou dúvidas:
- Documentação Vercel: https://vercel.com/docs
- Documentação Supabase: https://supabase.com/docs
- Documentação Prisma: https://www.prisma.io/docs
- Documentação Next.js: https://nextjs.org/docs

## Checklist Pré-Deploy

- [ ] Migrações do Prisma executadas
- [ ] Variáveis de ambiente configuradas na Vercel
- [ ] Redirect URLs configuradas no Supabase
- [ ] Build local executado com sucesso (`npm run build`)
- [ ] Código commitado e pushed para repositório Git
- [ ] Domínio customizado configurado (se aplicável)
- [ ] Testes básicos realizados

## Próximos Passos

Após o deploy bem-sucedido:
1. Configure backups automáticos do banco de dados
2. Implemente monitoramento de erros (Sentry, LogRocket, etc.)
3. Configure analytics (Google Analytics, Plausible, etc.)
4. Implemente testes automatizados (E2E com Playwright/Cypress)
5. Configure CI/CD pipeline
