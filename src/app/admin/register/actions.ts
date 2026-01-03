'use server';

import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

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

        // Try to cleanup - if condominium was created but admin failed, we need to handle this
        try {
            const existingCond = await prisma.condominium.findFirst({
                where: { adminEmail: email }
            });

            if (existingCond) {
                console.error(`Condominium created but admin registration failed for email: ${email}`);
            }
        } catch (cleanupError) {
            console.error('Cleanup check failed:', cleanupError);
        }

        return {
            error: `Erro ao salvar dados no banco: ${dbError.message || 'Erro desconhecido'}`,
            details: dbError.code
        };
    }
}
