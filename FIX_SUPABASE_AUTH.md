# Fix: Erro de Autenticação Supabase

## Problema Identificado

Erro ao tentar fazer upgrade de plano:
```
Error: Neither apiKey nor config.authenticator provided
```

## Causa Raiz

O arquivo `.env.local` está configurado com uma **publishable key**:
```
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ffHDS1A57LlLW4hE8YE6Wg_2My2Orz7
```

Mas o código do Supabase Client (`src/lib/supabase/client.ts`) espera uma **anon key** (JWT):
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Solução

### Opção 1: Obter a Anon Key do Dashboard (RECOMENDADO)

1. Acesse: https://supabase.com/dashboard/project/ymwkhihsvkrxqqbizpbm
2. Vá em **Settings** → **API**
3. Procure por **Project API keys**
4. Copie a chave **anon** (ou **public**) - é um token JWT longo
5. Atualize o `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Opção 2: Usar o Cliente Correto para Publishable Keys

Se preferir manter a publishable key, atualize o código do Supabase client:

**Arquivo:** `src/lib/supabase/client.ts`

```typescript
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export function createClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
      },
    }
  )
}
```

## Próximos Passos

1. Escolha uma das opções acima
2. Reinicie o servidor de desenvolvimento: `npm run dev`
3. Teste o fluxo de upgrade novamente

## Verificação

Após aplicar a correção, o upgrade deve funcionar sem erros.
