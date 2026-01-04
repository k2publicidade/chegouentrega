# Rotação de Credenciais e Segurança - CondomTrack

## Última Rotação de Credenciais
**Data:** 04 de Janeiro de 2026 às 14:00 (Brasília)
**Responsável:** Iniciado via Claude Code
**Status:** ✅ Em Progresso

---

## Checklist de Rotação de Credenciais

### 1. Banco de Dados Supabase PostgreSQL
- [ ] Acessar: https://app.supabase.com/project/ymwkhihsvkrxqqbizpbm/settings/database
- [ ] Clicar em "Reset Database Password"
- [ ] Copiar nova connection string (URI com pgbouncer)
- [ ] Copiar connection string direta (porta 5432)
- [ ] Testar conexão com Prisma Studio: `npm run prisma:studio`
- [ ] Atualizar `.env` LOCAL (linhas 7-9):
  - `DATABASE_URL` = Nova connection string
  - `DIRECT_URL` = Nova connection string direta
- [ ] **NÃO COMMITAR** o `.env` atualizado
- [ ] Validar que migrations funcionam

**Comando para testar:**
```bash
npm run prisma:studio
```

---

### 2. JWT Secrets (64 bytes)
- [ ] Gerar novo `JWT_SECRET` com comando:
  ```powershell
  node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(64).toString('base64'));"
  ```
- [ ] Gerar novo `JWT_REFRESH_SECRET` com comando:
  ```powershell
  node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(64).toString('base64'));"
  ```
- [ ] Validar que ambos têm ~88 caracteres
- [ ] Validar que são diferentes entre si
- [ ] Atualizar `.env` LOCAL (linhas 12-13)
- [ ] **NÃO COMMITAR** o `.env` atualizado

**Validação:**
- Caracteres: ~88
- Formato: Base64 (maiúsculas, minúsculas, números, +, /, =)

---

### 3. Resend API Key
- [ ] Acessar: https://resend.com/api-keys
- [ ] Copiar valores das chaves antigas (se houver):
  - `re_K9ahQQVK_3ccbHrnyrHVZnQpyBtEGdNE1` (antiga 1)
  - `re_QWSbVfmz_3yu4L8ch9XbweTbb5t4Nrpmt` (antiga 2)
- [ ] Criar NOVA chave com nome: "CondomTrack Production"
- [ ] Copiar nova chave
- [ ] Revogar chaves antigas (clique em "Delete" ou "Revoke")
- [ ] Atualizar `.env` LOCAL (linha 16):
  - `RESEND_API_KEY` = Nova chave

**Validação:**
- Chave deve começar com `re_`
- Chave deve ter ~30+ caracteres

---

### 4. OpenRouter API Key (Vision API)
- [ ] Acessar: https://openrouter.ai/keys
- [ ] Copiar chave antiga (se houver):
  - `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`
- [ ] Criar NOVA chave com nome: "CondomTrack Prod - Vision API"
- [ ] Copiar nova chave
- [ ] Revogar chave antiga
- [ ] Atualizar `.env` LOCAL (linha 53):
  - `OPENROUTER_API_KEY` = Nova chave

**Validação:**
- Chave deve começar com `sk-or-v1-`
- Testar criação de delivery com Smart Scan ativo

---

### 5. Validação Final do Desenvolvimento
- [ ] `npm install` - Instalar dependências
- [ ] `npm run dev` - Iniciar servidor de desenvolvimento
- [ ] Login de admin funciona
- [ ] Login de residente funciona
- [ ] Criar apartamento funciona
- [ ] Criar entrega funciona
- [ ] QR code gerado corretamente
- [ ] Email enviado ao criar apartamento
- [ ] Prisma Studio acessa banco corretamente

---

## Configuração no Vercel (Próxima Etapa)

Após validar localmente, configurar as mesmas credenciais no Vercel:

**Dashboard Vercel:**
1. Login: https://vercel.com/login
2. Selecionar projeto "CondomTrack"
3. **Settings > Environment Variables**
4. Adicionar/atualizar:
   - `DATABASE_URL` (nova)
   - `DIRECT_URL` (nova)
   - `JWT_SECRET` (novo)
   - `JWT_REFRESH_SECRET` (novo)
   - `RESEND_API_KEY` (novo)
   - `OPENROUTER_API_KEY` (novo)

---

## Frequência de Rotação Recomendada

| Credencial | Frequência | Urgência | Motivo |
|-----------|-----------|----------|---------|
| Senha do BD | A cada 90 dias | Média | Padrão de segurança |
| JWT Secrets | A cada 180 dias | Baixa | Tokens expiram |
| Resend API Key | Quando expirar | Alta | Envio de emails crítico |
| OpenRouter API Key | A cada 90 dias | Média | Controle de custos |

---

## Procedimento de Emergência (Comprometimento)

Se uma credencial for comprometida:

1. **Imediatamente:**
   - Revogar chave/senha comprometida
   - Gerar nova credencial
   - Atualizar em produção (Vercel)
   - Notificar administradores

2. **Dentro de 1 hora:**
   - Monitorar logs para acessos suspeitos
   - Verificar logs do Supabase
   - Verificar emails não autorizados

3. **Análise pós-incidente:**
   - Documentar o que aconteceu
   - Revisar políticas de acesso
   - Implementar alertas

---

## Contatos de Emergência

| Problema | Contato | Prioridade |
|----------|---------|-----------|
| Supabase indisponível | support@supabase.io | Crítica |
| Resend emails não enviando | support@resend.com | Alta |
| OpenRouter Vision API down | support@openrouter.ai | Média |
| Banco de dados corrompido | Backup + Supabase support | Crítica |

---

## Checklist Antes de Cada Deploy

- [ ] Credenciais atualizadas em `.env` local
- [ ] `.env` **NÃO** foi commitado
- [ ] Variáveis configuradas no Vercel
- [ ] Migrations foram executadas
- [ ] Testes passam com sucesso
- [ ] Build de produção passa
- [ ] Nenhum erro nos logs de desenvolvimento

---

## Formato de Armazenamento Seguro

### ✅ CORRETO:
- Variáveis de ambiente no Vercel (criptografadas)
- `.env.local` ignorado pelo Git
- Bitwarden/1Password para equipe
- Compartilhamento via link seguro

### ❌ INCORRETO:
- Hardcoded no código
- `.env` commitado no Git
- Compartilhado por Slack/Email
- Armazenado em documento público

---

## Histórico de Rotações

| Data | Tipo | Status | Observações |
|------|------|--------|------------|
| 04/01/2026 | Implementação inicial | ✅ Em andamento | Primeiras credenciais secure |

---

**Última atualização:** 04/01/2026
**Próxima revisão programada:** 90 dias
