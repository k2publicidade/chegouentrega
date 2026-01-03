
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const email = 'dotivorodriguesmaciel@gmail.com';

    console.log(`Looking for user with email: ${email}`);

    try {
        const admin = await prisma.administrator.findUnique({
            where: { email },
        });

        if (admin) {
            console.log('✅ User FOUND in Administrator table:', admin);
            if (!admin.active) {
                console.log('⚠️ User is inactive. Activating...');
                await prisma.administrator.update({
                    where: { email },
                    data: { active: true }
                });
                console.log('✅ User activated.');
            }
        } else {
            console.log('❌ User NOT FOUND in Administrator table.');
            console.log('Creating user...');

            // Create default condominium if needed
            let condo = await prisma.condominium.findFirst();
            if (!condo) {
                console.log('Creating default condominium...');
                condo = await prisma.condominium.create({
                    data: {
                        name: 'Condomínio Teste',
                        address: 'Rua Teste, 123',
                        adminEmail: email, // Using the email defined at the start of main()
                    }
                });
            }

            // Create the admin user
            // Note: We need the authUserId. Since we can't easily get it here without auth admin access,
            // we'll insert a placeholder or ask the user to sign up first. 
            // BUT, for the loop testing, the user IS signed up in Supabase.
            // Ideally we'd get the ID from the browser session token, but we can't here.
            // However, we can try to guess or leave it null (if schema allows) or put a placeholder
            // and then update it on first login? No, the lookup depends on it.

            console.log('!!! cannot create admin automatically without authUserId. checking if we can list users...');
        }
    } catch (error) {
        console.error('Database error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
