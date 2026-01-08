# Configuração de Cron Jobs

Este diretório contém endpoints que devem ser executados periodicamente via cron jobs.

## Trial Expiration Alerts (`/api/cron/trial-expiration`)

Envia alertas de expiração de trial para administradores:
- **2 dias antes**: Aviso inicial
- **1 dia antes**: Aviso urgente
- **Dia da expiração**: Aviso final

### Configuração

#### 1. Variável de Ambiente

Adicione ao `.env`:
```bash
CRON_SECRET=seu_token_secreto_aqui
```

> **Dica**: Gere um token seguro com:
> ```bash
> openssl rand -base64 32
> ```

#### 2. Escolha o Método de Agendamento

##### Opção A: Vercel Cron (Recomendado para Vercel)

1. Crie `vercel.json` na raiz do projeto:
```json
{
  "crons": [{
    "path": "/api/cron/trial-expiration",
    "schedule": "0 10 * * *"
  }]
}
```

2. Configure `CRON_SECRET` nas variáveis de ambiente da Vercel:
   - Dashboard Vercel → Seu Projeto → Settings → Environment Variables
   - Adicione: `CRON_SECRET` = `seu_token_secreto`

3. Faça deploy:
```bash
git add vercel.json
git commit -m "Add Vercel cron configuration"
git push
```

**Nota**: Vercel Cron está disponível apenas em planos Pro ou superior. Para plano Hobby, use uma das outras opções.

##### Opção B: Serviço de Cron Externo (Gratuito)

**Usando cron-job.org:**

1. Crie conta em [cron-job.org](https://cron-job.org)
2. Crie novo cron job:
   - **URL**: `https://seu-dominio.com/api/cron/trial-expiration`
   - **Método**: POST
   - **Schedule**: `0 10 * * *` (10h diariamente)
   - **Headers**:
     ```
     Authorization: Bearer seu_token_secreto_aqui
     ```

**Usando EasyCron:**

1. Crie conta em [easycron.com](https://easycron.com)
2. Crie novo cron:
   - **URL**: `https://seu-dominio.com/api/cron/trial-expiration`
   - **HTTP Method**: POST
   - **Cron Expression**: `0 10 * * *`
   - **Custom HTTP Headers**:
     ```
     Authorization: Bearer seu_token_secreto_aqui
     ```

##### Opção C: Servidor Linux com Crontab

1. Edite crontab:
```bash
crontab -e
```

2. Adicione a linha (executar diariamente às 10h):
```bash
0 10 * * * curl -X POST -H "Authorization: Bearer SEU_CRON_SECRET" https://seu-dominio.com/api/cron/trial-expiration
```

3. Salve e feche o editor.

##### Opção D: GitHub Actions (Gratuito)

1. Crie `.github/workflows/trial-expiration-cron.yml`:
```yaml
name: Trial Expiration Alerts

on:
  schedule:
    # Executar diariamente às 10h UTC
    - cron: '0 10 * * *'
  workflow_dispatch: # Permite execução manual

jobs:
  trial-expiration:
    runs-on: ubuntu-latest
    steps:
      - name: Call trial expiration endpoint
        run: |
          curl -X POST \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}" \
            https://seu-dominio.com/api/cron/trial-expiration
```

2. Configure o secret no GitHub:
   - Repository → Settings → Secrets and variables → Actions
   - Adicione: `CRON_SECRET` = `seu_token_secreto`

### Horário de Execução

O cron está configurado para executar **diariamente às 10h** (horário do servidor).

Para alterar o horário, modifique o schedule:
- `0 10 * * *` = 10:00 (10h)
- `0 14 * * *` = 14:00 (14h)
- `30 9 * * *` = 09:30

**Formato**: `minuto hora dia mês dia-da-semana`

### Testar Manualmente

```bash
curl -X POST \
  -H "Authorization: Bearer SEU_CRON_SECRET" \
  http://localhost:3000/api/cron/trial-expiration
```

**Resposta esperada**:
```json
{
  "success": true,
  "message": "Trial expiration check completed",
  "results": {
    "sent": 2,
    "failed": 0,
    "skipped": 1
  }
}
```

### Logs

Os logs do cron job incluem:
- `[TRIAL EXPIRATION CRON]` prefix em todos os logs
- Quantos trials foram encontrados
- Emails enviados com sucesso
- Emails que falharam (com erro)
- Subscriptions ignoradas (sem admin, fora do range, etc)

Verifique os logs da sua aplicação para monitorar a execução.

### Troubleshooting

**Problema**: "Cron secret not configured"
- **Solução**: Adicione `CRON_SECRET` ao `.env` (local) ou às variáveis de ambiente (produção)

**Problema**: "Unauthorized"
- **Solução**: Verifique se o header `Authorization: Bearer SEU_TOKEN` está correto

**Problema**: Emails não estão sendo enviados
- **Solução**: Verifique configuração de email (SMTP ou Resend) no `.env`
- Veja logs para mensagens de erro específicas

**Problema**: Cron não está executando
- **Solução (Vercel)**: Verifique se você está no plano Pro ou superior
- **Solução (Externa)**: Verifique se o serviço de cron está ativo e configurado corretamente
- **Solução (GitHub Actions)**: Verifique se o workflow está habilitado

### Monitoramento

Recomenda-se configurar monitoramento para garantir que o cron está executando:

1. **Dead Man's Snitch** (gratuito até 1 monitor):
   - Criar snitch em [deadmanssnitch.com](https://deadmanssnitch.com)
   - Adicionar chamada ao final do cron job

2. **Healthchecks.io** (gratuito até 20 checks):
   - Criar check em [healthchecks.io](https://healthchecks.io)
   - Enviar ping após execução bem-sucedida

3. **Logs personalizados**:
   - Enviar notificação para Slack/Discord após cada execução
   - Salvar resultados em banco de dados para auditoria
