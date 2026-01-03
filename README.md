# Chegou Entrega

Sistema web completo de gerenciamento de entregas em condomínios com autenticação segura, QR codes, scanner para moradores, notificações por email e relatórios gráficos.

## Stack Tecnológico

- **Frontend/Backend**: Next.js 14+ (App Router com TypeScript)
- **Database**: PostgreSQL com Prisma ORM
- **Autenticação**: JWT (jsonwebtoken)
- **QR Code**: qrcode (geração) + html5-qrcode (scanner)
- **Email**: Nodemailer + React Email
- **Charts**: Recharts
- **PDF**: jsPDF + jspdf-autotable
- **UI**: Shadcn/UI + Tailwind CSS
- **Validação**: Zod + React Hook Form

## Instalação

1. Clone o repositório
```bash
git clone <repository-url>
cd condomtrack
```

2. Instale as dependências
```bash
npm install
```

3. Configure as variáveis de ambiente
```bash
cp .env.example .env.local
```

Edite `.env.local` com suas configurações:
- Configure a DATABASE_URL para seu PostgreSQL
- Gere JWT secrets seguros: `openssl rand -base64 32`
- Configure SMTP para emails

4. Configure o banco de dados
```bash
npm run prisma:migrate
npm run prisma:seed
```

5. Rode o servidor de desenvolvimento
```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## Scripts Disponíveis

- `npm run dev` - Inicia servidor de desenvolvimento
- `npm run build` - Build para produção
- `npm start` - Inicia servidor de produção
- `npm run lint` - Roda ESLint
- `npm run prisma:migrate` - Roda migrations do Prisma
- `npm run prisma:studio` - Abre Prisma Studio
- `npm run prisma:seed` - Popula banco com dados de teste

## Funcionalidades

### Admin Dashboard
- Autenticação JWT segura
- CRUD de apartamentos
- CRUD de moradores
- Gerenciamento completo de encomendas
- Geração automática de QR codes
- Busca e filtros avançados
- Dashboard com métricas e gráficos
- Export de relatórios em PDF
- Histórico completo de movimentações

### Portal do Morador
- Autenticação JWT
- Scanner de QR code via câmera
- Confirmação de recebimento
- Assinatura digital (opcional)
- Histórico de encomendas
- Download de comprovantes
- Recuperação de senha

### Notificações
- Email automático ao receber encomenda
- Email de recuperação de senha
- Templates responsivos com React Email

## Arquitetura Multi-Tenant

O sistema suporta múltiplos condomínios na mesma instalação com isolamento completo de dados:
- Filtros automáticos por `condominiumId` via Prisma extensions
- JWT contém contexto do condomínio
- Validações em todas as operações

## Segurança

- JWT com tokens de acesso (1h) e refresh (7 dias)
- Passwords hasheados com bcrypt (12 rounds)
- Proteção contra SQL Injection (Prisma ORM)
- Proteção contra XSS (sanitização + CSP headers)
- CSRF tokens
- Rate limiting
- Validação rigorosa de QR codes

## Licença

MIT
