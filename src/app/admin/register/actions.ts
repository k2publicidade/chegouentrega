'use server';

import { createClient } from '@/lib/supabase/server';
import { PrismaClient } from '@prisma/client';
import { revalidatePath } from 'next/cache';

// Create a fresh Prisma instance for registration to avoid prepared statement conflicts
function createFreshPrisma() {
    return new PrismaClient({
        log: ['error'],
        datasources: {
            db: {
                url: process.env.DIRECT_URL || process.env.DATABASE_URL,
            },
        },
    });
}

export async function registerAdmin(formData: FormData) {
    const condominiumName = formData.get('condominiumName') as string;
    const adminName = formData.get('adminName') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!condominiumName || !adminName || !email || !password) {
        return { error: 'Todos os campos são obrigatórios' };
    }

    const supabase = createClient();

    // 1. SignUp in Supabase Auth
    let authUser = null;

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                name: adminName,
                role: 'ADMIN',
            },
        },
    });

    if (signUpError) {
        // If user already exists, try to sign in to "recover" the registration
        if (signUpError.message.includes('already registered') || signUpError.status === 400) {
            console.log("User already exists, attempting to sign in to complete setup...");
            const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (signInError) {
                console.error('SignIn Error during recovery:', signInError);
                return { error: 'Este e-mail já está cadastrado. Tente fazer login ou use outro e-mail.' };
            }
            authUser = signInData.user;
        } else {
            console.error('Supabase Auth Error:', signUpError);
            return { error: signUpError.message };
        }
    } else {
        authUser = signUpData.user;
    }

    if (!authUser || !authUser.id) {
        return { error: 'Erro ao criar ou recuperar usuário no Supabase' };
    }

    // Create fresh Prisma instance using DIRECT_URL to avoid prepared statement conflicts
    const prisma = createFreshPrisma();

    try {
        // 2. Create Condominium and Admin in DB with explicit active status
        // ALL registrations MUST be administrators with full privileges
        const result = await prisma.$transaction(async (tx) => {
            const condominium = await tx.condominium.create({
                data: {
                    name: condominiumName,
                    adminEmail: email,
                    active: true, // Explicitly ensure condominium is active
                },
            });

            const admin = await tx.administrator.create({
                data: {
                    name: adminName,
                    email: email,
                    authUserId: authUser!.id,
                    condominiumId: condominium.id,
                    active: true, // CRITICAL: All registrations are ACTIVE administrators
                },
            });

            return { condominium, admin };
        });

        // 3. Verify the administrator was created successfully
        const verifyAdmin = await prisma.administrator.findUnique({
            where: { authUserId: authUser.id },
        });

        if (!verifyAdmin || !verifyAdmin.active) {
            throw new Error('Falha ao criar administrador. Por favor, tente novamente.');
        }

        // Logout user after registration to force them to login
        await supabase.auth.signOut();

        revalidatePath('/admin');
        return { success: true, condominiumId: result.condominium.id };
    } catch (dbError: any) {
        console.error('Database Error:', dbError);
        console.error('Error Message:', dbError.message);
        console.error('Error Code:', dbError.code);

        return {
            error: `Erro ao salvar dados no banco: ${dbError.message || 'Erro desconhecido'}`,
            details: dbError.code
        };
    } finally {
        // Always disconnect to release connection back to pool
        await prisma.$disconnect();
    }
}
