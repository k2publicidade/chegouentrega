
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@condominio.com.br';
    console.log(`Checking for user with email: ${email}`);

    const admin = await prisma.administrator.findUnique({
        where: {
            email: email,
        },
        include: {
            condominium: true
        }
    });

    if (admin) {
        console.log('User FOUND in database:', JSON.stringify(admin, null, 2));
    } else {
        console.log('User NOT FOUND in database.');
    }

    // Also lists all admins to be sure
    const allAdmins = await prisma.administrator.findMany();
    console.log(`Total admins in DB: ${allAdmins.length}`);
}

main()
    .catch((e) => {
        console.error('Error querying database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
