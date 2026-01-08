'use server';

import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// Tipos de retorno para melhor tratamento na UI
export type RegisterResult =
    | { success: true; condominiumId: string; authUserId: string }
    | { error: string; errorType?: 'INCOMPLETE_REGISTRATION' | 'EMAIL_IN_USE' | 'VALIDATION' | 'DATABASE' | 'UNKNOWN' }
    | { incompleteRegistration: true; message: string };

export async function registerAdmin(formData: FormData): Promise<RegisterResult> {
    console.log('[REGISTER ACTION] Starting registration process...');

    const condominiumName = formData.get('condominiumName') as string;
    const adminName = formData.get('adminName') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    console.log('[REGISTER ACTION] Form data:', { condominiumName, adminName, email, hasPassword: !!password });

    if (!condominiumName || !adminName || !email || !password) {
        console.log('[REGISTER ACTION] Validation failed - missing fields');
        return { error: 'Todos os campos sao obrigatorios', errorType: 'VALIDATION' };
    }

    // Verificar se ja existe admin no Prisma com este email
    console.log('[REGISTER ACTION] Checking for existing admin...');
    const existingAdmin = await prisma.administrator.findUnique({
        where: { email },
        select: { id: true, active: true }
    });

    if (existingAdmin) {
        console.log('[REGISTER ACTION] Email already in use');
        return {
            error: 'Este email ja esta cadastrado como administrador. Tente fazer login.',
            errorType: 'EMAIL_IN_USE'
        };
    }

    console.log('[REGISTER ACTION] Creating Supabase client...');
    const supabase = createClient();

    // 1. SignUp in Supabase Auth
    let authUser = null;

    console.log('[REGISTER ACTION] Attempting Supabase signup...');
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
        console.log('[REGISTER ACTION] Supabase signup error:', signUpError.message, signUpError.status);
        // Se usuario ja existe no Supabase mas NAO existe no Prisma = CADASTRO INCOMPLETO
        if (signUpError.message.includes('already registered') || signUpError.status === 400) {
            console.log('[REGISTER ACTION] Detected incomplete registration for:', email);

            // Tentar fazer login para verificar se a senha e a mesma
            const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (signInError) {
                // Senha diferente ou outro erro - orientar usuario a recuperar senha
                console.error('SignIn Error during recovery:', signInError);
                return {
                    incompleteRegistration: true,
                    message: `Detectamos um cadastro incompleto para ${email}. Use a opcao "Esqueci minha senha" para redefinir sua senha e completar o cadastro.`
                };
            }

            // Senha correta - continuar com o cadastro no Prisma
            authUser = signInData.user;
        } else {
            console.error('Supabase Auth Error:', signUpError);
            return { error: signUpError.message, errorType: 'UNKNOWN' };
        }
    } else {
        authUser = signUpData.user;
    }

    if (!authUser || !authUser.id) {
        return { error: 'Erro ao criar ou recuperar usuario no Supabase', errorType: 'UNKNOWN' };
    }


    try {
        console.log('[REGISTER ACTION] Starting database transaction...');
        // 2. Create Condominium and Admin in DB with explicit active status
        // ALL registrations MUST be administrators with full privileges
        const result = await prisma.$transaction(async (tx) => {
            console.log('[REGISTER ACTION] Creating condominium...');
            const condominium = await tx.condominium.create({
                data: {
                    name: condominiumName,
                    adminEmail: email,
                    active: true, // Explicitly ensure condominium is active
                },
            });

            console.log('[REGISTER ACTION] Creating administrator...');
            const admin = await tx.administrator.create({
                data: {
                    name: adminName,
                    email: email,
                    authUserId: authUser!.id,
                    condominiumId: condominium.id,
                    active: true, // CRITICAL: All registrations are ACTIVE administrators
                },
            });

            console.log('[REGISTER ACTION] Transaction completed successfully');
            return { condominium, admin };
        });

        // 3. Verify the administrator was created successfully
        const verifyAdmin = await prisma.administrator.findUnique({
            where: { authUserId: authUser.id },
        });

        if (!verifyAdmin || !verifyAdmin.active) {
            throw new Error('Falha ao criar administrador. Por favor, tente novamente.');
        }

        // Keep user logged in for onboarding flow
        // (Don't sign out like before)

        revalidatePath('/admin');

        const successResult: RegisterResult = {
            success: true as const,
            condominiumId: result.condominium.id,
            authUserId: authUser.id
        };
        console.log('[REGISTER ACTION] Returning success result:', JSON.stringify(successResult, null, 2));
        return successResult;
    } catch (dbError: any) {
        console.error('Database Error:', dbError);
        console.error('Error Message:', dbError.message);
        console.error('Error Code:', dbError.code);

        return {
            error: `Erro ao salvar dados no banco. Por favor, use "Esqueci minha senha" com o email ${email} para completar seu cadastro.`,
            errorType: 'DATABASE'
        };
    } finally {
        // Always disconnect to release connection back to pool
        await prisma.$disconnect();
    }
}

// Nova action para completar cadastro incompleto
export async function completeIncompleteRegistration(formData: FormData): Promise<RegisterResult> {
    const condominiumName = formData.get('condominiumName') as string;
    const adminName = formData.get('adminName') as string;
    const authUserId = formData.get('authUserId') as string;
    const email = formData.get('email') as string;

    if (!condominiumName || !adminName || !authUserId || !email) {
        return { error: 'Dados incompletos', errorType: 'VALIDATION' };
    }

    // Verificar se ja existe admin para este authUserId
    const existingAdmin = await prisma.administrator.findUnique({
        where: { authUserId },
    });

    if (existingAdmin) {
        return { error: 'Cadastro ja foi completado anteriormente', errorType: 'EMAIL_IN_USE' };
    }

    // Verificar se ja existe admin com este email
    const existingByEmail = await prisma.administrator.findUnique({
        where: { email },
    });

    if (existingByEmail) {
        return { error: 'Este email ja esta em uso por outro administrador', errorType: 'EMAIL_IN_USE' };
    }

    try {
        const result = await prisma.$transaction(async (tx) => {
            const condominium = await tx.condominium.create({
                data: {
                    name: condominiumName,
                    adminEmail: email,
                    active: true,
                },
            });

            const admin = await tx.administrator.create({
                data: {
                    name: adminName,
                    email: email,
                    authUserId: authUserId,
                    condominiumId: condominium.id,
                    active: true,
                },
            });

            return { condominium, admin };
        });

        revalidatePath('/admin');
        return { success: true, condominiumId: result.condominium.id, authUserId };

    } catch (dbError: any) {
        console.error('Complete registration error:', dbError);
        return {
            error: `Erro ao completar cadastro: ${dbError.message || 'Erro desconhecido'}`,
            errorType: 'DATABASE'
        };
    } finally {
        await prisma.$disconnect();
    }
}
