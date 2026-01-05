import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando seed do sistema Master...");

  // Create default plans
  const plans = [
    {
      name: "Plano Básico",
      description: "Ideal para condomínios pequenos com até 50 unidades",
      monthlyPrice: 99.90,
      annualPrice: 999.00,
      maxApartments: 50,
      maxAdmins: 1,
      maxResidents: -1,
      maxDeliveriesPerMonth: 500,
      features: ["qr_scanning", "email_notifications"],
      displayOrder: 1,
    },
    {
      name: "Plano Profissional",
      description: "Para condomínios médios com mais recursos e analytics",
      monthlyPrice: 199.90,
      annualPrice: 1999.00,
      maxApartments: 150,
      maxAdmins: 3,
      maxResidents: -1,
      maxDeliveriesPerMonth: -1,
      features: ["qr_scanning", "email_notifications", "analytics_basic", "reports"],
      displayOrder: 2,
    },
    {
      name: "Plano Enterprise",
      description: "Recursos ilimitados para grandes condomínios e redes",
      monthlyPrice: 399.90,
      annualPrice: 3999.00,
      maxApartments: -1,
      maxAdmins: -1,
      maxResidents: -1,
      maxDeliveriesPerMonth: -1,
      features: [
        "qr_scanning",
        "email_notifications",
        "analytics_advanced",
        "reports",
        "api_access",
        "priority_support",
      ],
      displayOrder: 3,
    },
  ];

  for (const plan of plans) {
    const existing = await prisma.subscriptionPlan.findUnique({
      where: { name: plan.name },
    });

    if (!existing) {
      await prisma.subscriptionPlan.create({ data: plan });
      console.log(`✓ Plano "${plan.name}" criado`);
    } else {
      console.log(`- Plano "${plan.name}" já existe`);
    }
  }

  console.log("\nSeed do sistema Master concluído!");
  console.log("\nPara criar um MasterAdmin, use o Supabase Auth para criar um usuário");
  console.log("e depois execute o seguinte SQL no Supabase:");
  console.log(`
INSERT INTO master_admins (id, auth_user_id, email, name, role, permissions, active)
VALUES (
  gen_random_uuid(),
  'SEU_AUTH_USER_ID_AQUI',
  'seu_email@exemplo.com',
  'Super Admin',
  'SUPER_ADMIN',
  ARRAY['manage:all'],
  true
);
  `);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
