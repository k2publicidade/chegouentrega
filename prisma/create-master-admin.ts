import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";

const prisma = new PrismaClient();

// Configuração do Supabase Admin Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

async function createMasterAdmin() {
  const email = "k2publicidade@yahoo.com.br";
  const name = "Cássio Lemos";

  console.log(`\nCriando MasterAdmin para: ${email}`);
  console.log("=".repeat(50));

  // Verificar se já existe
  const existing = await prisma.masterAdmin.findUnique({
    where: { email },
  });

  if (existing) {
    console.log("✓ MasterAdmin já existe para este email!");
    console.log(`  ID: ${existing.id}`);
    console.log(`  Nome: ${existing.name}`);
    console.log(`  Role: ${existing.role}`);
    return;
  }

  // Buscar usuário no Supabase Auth
  if (!supabaseServiceKey) {
    console.error("\n❌ SUPABASE_SERVICE_ROLE_KEY não configurada!");
    console.log("\nPara criar o MasterAdmin manualmente, execute no SQL Editor do Supabase:");
    console.log(`
INSERT INTO master_admins (id, auth_user_id, email, name, role, permissions, active, created_at, updated_at)
SELECT
  gen_random_uuid(),
  id,
  '${email}',
  '${name}',
  'SUPER_ADMIN',
  ARRAY['manage:all'],
  true,
  now(),
  now()
FROM auth.users
WHERE email = '${email}';
    `);
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // Buscar usuário pelo email
  const { data: users, error } = await supabase.auth.admin.listUsers();

  if (error) {
    console.error("Erro ao buscar usuários:", error.message);
    return;
  }

  const user = users.users.find((u) => u.email === email);

  if (!user) {
    console.error(`\n❌ Usuário com email ${email} não encontrado no Supabase Auth!`);
    console.log("\nVocê precisa primeiro criar o usuário no Supabase:");
    console.log("1. Acesse: https://supabase.com/dashboard");
    console.log("2. Vá em Authentication > Users");
    console.log("3. Clique em 'Add user' e crie com este email");
    console.log("4. Execute este script novamente");
    return;
  }

  console.log(`✓ Usuário encontrado no Supabase Auth`);
  console.log(`  Auth User ID: ${user.id}`);

  // Criar MasterAdmin
  const masterAdmin = await prisma.masterAdmin.create({
    data: {
      authUserId: user.id,
      email: email,
      name: name,
      role: "SUPER_ADMIN",
      permissions: ["manage:all"],
      active: true,
    },
  });

  console.log(`\n✓ MasterAdmin criado com sucesso!`);
  console.log(`  ID: ${masterAdmin.id}`);
  console.log(`  Email: ${masterAdmin.email}`);
  console.log(`  Nome: ${masterAdmin.name}`);
  console.log(`  Role: ${masterAdmin.role}`);
  console.log(`\n🚀 Acesse /master/login para entrar no painel Master!`);
}

createMasterAdmin()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
