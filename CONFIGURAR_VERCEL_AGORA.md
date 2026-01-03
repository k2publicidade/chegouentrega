# ⚡ CONFIGURAR VERCEL AGORA - 5 MINUTOS

## 🎯 O que fazer AGORA para o deploy funcionar:

### 1️⃣ Abra o Vercel Dashboard
🔗 https://vercel.com/dashboard

### 2️⃣ Vá para Settings > Environment Variables
Clique no seu projeto `chegouentrega` > Settings > Environment Variables

### 3️⃣ Adicione estas 8 variáveis (copie e cole):

#### ✅ Variável 1: DATABASE_URL
```
Nome: DATABASE_URL
Valor: postgresql://postgres:Frajola%40212@db.ymwkhihsvkrxqqbizpbm.supabase.co:5432/postgres?sslmode=require
Ambientes: ✓ Production ✓ Preview ✓ Development
```

#### ✅ Variável 2: JWT_SECRET
```
Nome: JWT_SECRET
Valor: prod-secret-2026-ChegouEntrega-JWT-Main-Key-Secure
Ambientes: ✓ Production ✓ Preview ✓ Development
```

#### ✅ Variável 3: JWT_REFRESH_SECRET
```
Nome: JWT_REFRESH_SECRET
Valor: prod-refresh-2026-ChegouEntrega-JWT-Refresh-Key-Secure
Ambientes: ✓ Production ✓ Preview ✓ Development
```

#### ✅ Variável 4: RESEND_API_KEY
```
Nome: RESEND_API_KEY
Valor: re_K9ahQQVK_3ccbHrnyrHVZnQpyBtEGdNE1
Ambientes: ✓ Production ✓ Preview ✓ Development
```

#### ✅ Variável 5: RESEND_FROM
```
Nome: RESEND_FROM
Valor: Chegou Entrega <onboarding@resend.dev>
Ambientes: ✓ Production ✓ Preview ✓ Development
```

#### ✅ Variável 6: NEXT_PUBLIC_SUPABASE_URL
```
Nome: NEXT_PUBLIC_SUPABASE_URL
Valor: https://ymwkhihsvkrxqqbizpbm.supabase.co
Ambientes: ✓ Production ✓ Preview ✓ Development
```

#### ✅ Variável 7: NEXT_PUBLIC_SUPABASE_ANON_KEY
```
Nome: NEXT_PUBLIC_SUPABASE_ANON_KEY
Valor: sb_publishable_ffHDS1A57LlLW4hE8YE6Wg_2My2Orz7
Ambientes: ✓ Production ✓ Preview ✓ Development
```

#### ✅ Variável 8: NEXT_PUBLIC_APP_URL
```
Nome: NEXT_PUBLIC_APP_URL
Valor: https://chegouentrega.vercel.app
Ambientes: ✓ Production ✓ Preview ✓ Development

⚠️ ATENÇÃO: Substitua "chegouentrega.vercel.app" pela URL real do seu app!
Você pode encontrá-la em: Vercel Dashboard > Seu Projeto > Domains
```

### 4️⃣ Salve e Redeploy

Após adicionar TODAS as variáveis:

1. **Vá para:** Deployments
2. **Clique nos "..."** do último deployment (que falhou)
3. **Clique em "Redeploy"**
4. **Aguarde o build** (~2-3 minutos)
5. **✅ Deploy bem-sucedido!**

---

## 📋 Checklist Rápido

Antes de fazer redeploy, confirme:

- [ ] Adicionei DATABASE_URL
- [ ] Adicionei JWT_SECRET
- [ ] Adicionei JWT_REFRESH_SECRET
- [ ] Adicionei RESEND_API_KEY
- [ ] Adicionei RESEND_FROM
- [ ] Adicionei NEXT_PUBLIC_SUPABASE_URL
- [ ] Adicionei NEXT_PUBLIC_SUPABASE_ANON_KEY
- [ ] Adicionei NEXT_PUBLIC_APP_URL (com URL correta!)
- [ ] Marquei "Production", "Preview" e "Development" em todas
- [ ] Cliquei em "Save" após cada variável

---

## 🎬 GIF de Como Fazer

### Adicionar Variável:
```
1. Clique em "Add New"
2. Type: "Environment Variable" (já selecionado)
3. Name: [Cole o nome da variável]
4. Value: [Cole o valor]
5. Environments:
   ✓ Production
   ✓ Preview
   ✓ Development
6. Clique "Save"
7. Repita para TODAS as 8 variáveis
```

---

## ⏱️ Tempo Estimado

- Adicionar 8 variáveis: **3-4 minutos**
- Redeploy + Build: **2-3 minutos**
- **Total: ~6 minutos**

---

## 🆘 Se der erro mesmo após configurar:

### Erro: "Missing environment variable X"
- Verifique se você adicionou TODAS as 8 variáveis
- Verifique se marcou os 3 ambientes (Production, Preview, Development)
- Clique em "Save" após cada variável

### Erro: "Prisma..."
- Certifique-se que DATABASE_URL está correto
- Teste a conexão no Supabase Dashboard

### Erro: "Build failed"
- Veja os logs completos em: Deployments > Clique no deployment > View Function Logs
- Copie e cole o erro para análise

---

## ✅ Sucesso!

Quando o deploy funcionar, você verá:

```
✓ Building
✓ Generating...
✓ Completed in 45s
✓ Deployment Ready
```

E poderá acessar: **https://seu-dominio.vercel.app** 🎉

---

## 📞 Suporte

Se precisar de ajuda, compartilhe:
1. Screenshot das variáveis configuradas (sem mostrar os valores!)
2. Log completo do erro de deploy
3. URL do projeto na Vercel

---

**Configurado? Faça o redeploy agora!** 🚀
