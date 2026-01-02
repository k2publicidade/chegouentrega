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

    if (!authUser) {
        return { error: 'Erro ao criar ou recuperar usuário no Supabase' };
    }

    try {
        // 2. Create Condominium and Admin in DB
        // Using simple transaction
        const result = await prisma.$transaction(async (tx) => {
            const condominium = await tx.condominium.create({
                data: {
                    name: condominiumName,
                    adminEmail: email,
                },
            });

            const admin = await tx.administrator.create({
                data: {
                    name: adminName,
                    email: email,
                    authUserId: authUser!.id,
                    condominiumId: condominium.id,
                },
            });

            return { condominium, admin };
        });

        // Logout user after registration to force them to login
        await supabase.auth.signOut();

        revalidatePath('/admin');
        return { success: true };
    } catch (dbError: any) {
        console.error('Database Error:', dbError);
        // Debugging: Write error to file to inspect it
        try {
            const fs = require('fs');
            fs.appendFileSync('debug_log.txt', `${new Date().toISOString()} - Database Error: ${JSON.stringify(dbError, null, 2)}\nMessage: ${dbError.message}\nStack: ${dbError.stack}\n---\n`);
        } catch (fsError) {
            console.error("Failed to write log", fsError);
        }

        return { error: `Erro ao salvar dados no banco: ${dbError.message || 'Erro desconhecido'}` };
    }
}
