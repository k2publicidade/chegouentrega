'use server';

import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// Tipos de retorno para melhor tratamento na UI
export type RegisterResult =
    | {
        success: true;
        condominiumId: string;
        authUserId: string;
        planName: string;
        trialEndDate: string;
      }
    | { error: string; errorType?: 'INCOMPLETE_REGISTRATION' | 'EMAIL_IN_USE' | 'VALIDATION' | 'DATABASE' | 'UNKNOWN' }
    | { incompleteRegistration: true; message: string };

export async function registerAdmin(formData: FormData): Promise<RegisterResult> {

    const condominiumName = formData.get('condominiumName') as string;
    const adminName = formData.get('adminName') as string;
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = formData.get('password') as string;


    if (email.endsWith('@chegouentrega.com.br')) {
        return { error: 'Este domínio é reservado para acessos emitidos pela equipe.', errorType: 'VALIDATION' };
    }
    if (!condominiumName || !adminName || !email || !password) {
        return { error: 'Todos os campos sao obrigatorios', errorType: 'VALIDATION' };
    }

    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || !condominiumName.trim() || !adminName.trim()) {
        return { error: 'Confira os dados e use uma senha com pelo menos 8 caracteres.', errorType: 'VALIDATION' };
    }

    // Verificar se ja existe admin no Prisma com este email
    const existingAdmin = await prisma.administrator.findUnique({
        where: { email },
        select: { id: true, active: true }
    });

    if (existingAdmin) {
        return {
            error: 'Este email ja esta cadastrado como administrador. Tente fazer login.',
            errorType: 'EMAIL_IN_USE'
        };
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
        // Se usuario ja existe no Supabase mas NAO existe no Prisma = CADASTRO INCOMPLETO
        if (signUpError.message.includes('already registered') || signUpError.status === 400) {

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
        // 2. Create Condominium, Admin, and Trial Subscription in DB
        // ALL registrations MUST be administrators with full privileges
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
                    authUserId: authUser!.id,
                    condominiumId: condominium.id,
                    active: true,
                },
            });

            // 3. Get Basic plan (or first active plan)
            const basicPlan = await tx.subscriptionPlan.findFirst({
                where: {
                    isActive: true,
                    OR: [
                        { name: { contains: 'Basic', mode: 'insensitive' } },
                        { name: { contains: 'Básico', mode: 'insensitive' } },
                    ]
                },
                orderBy: { displayOrder: 'asc' }
            });

            if (!basicPlan) {
                throw new Error('Nenhum plano ativo encontrado para criar trial');
            }

            // 4. Create trial subscription (7 days)
            const now = new Date();
            const trialEndDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 dias

            const subscription = await tx.subscription.create({
                data: {
                    condominiumId: condominium.id,
                    planId: basicPlan.id,
                    status: 'TRIAL',
                    billingPeriod: 'monthly',
                    renewalDate: trialEndDate,
                    currentPeriodStart: now,
                    currentPeriodEnd: trialEndDate,
                    autoRenew: true,
                },
            });

            return { condominium, admin, subscription, plan: basicPlan };
        });

        // 3. Verify the administrator was created successfully
        const verifyAdmin = await prisma.administrator.findUnique({
            where: { authUserId: authUser.id },
        });

        if (!verifyAdmin || !verifyAdmin.active) {
            throw new Error('Falha ao criar administrador. Por favor, tente novamente.');
        }

        // 4. Send welcome email
        try {
            // Dynamic import to prevent build-time analysis
            const { sendWelcomeEmail } = await import('@/lib/email');
            await sendWelcomeEmail({
                to: email,
                adminName,
                condominiumName,
                planName: result.plan.name,
                trialEndDate: new Date(result.subscription.currentPeriodEnd!).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                }),
                email,
            });
        } catch (emailError) {
            // Don't fail registration if email fails - just log it
            console.error('[REGISTER ACTION] Failed to send welcome email:', emailError);
        }

        // Keep user logged in for onboarding flow
        // (Don't sign out like before)

        revalidatePath('/admin');

        const successResult: RegisterResult = {
            success: true as const,
            condominiumId: result.condominium.id,
            authUserId: authUser.id,
            planName: result.plan.name,
            trialEndDate: result.subscription.currentPeriodEnd!.toISOString(),
        };
        return successResult;
    } catch (dbError: any) {
        console.error('Database Error:', dbError);
        console.error('Error Message:', dbError.message);
        console.error('Error Code:', dbError.code);

        return {
            error: `Erro ao salvar dados no banco. Por favor, use "Esqueci minha senha" com o email ${email} para completar seu cadastro.`,
            errorType: 'DATABASE'
        };
    }
}

// Nova action para completar cadastro incompleto
export async function completeIncompleteRegistration(formData: FormData): Promise<RegisterResult> {
    const condominiumName = formData.get('condominiumName') as string;
    const adminName = formData.get('adminName') as string;
    const { data: { user } } = await createClient().auth.getUser();
    if (!user?.email || user.id !== formData.get('authUserId') ||
        user.email.toLowerCase() !== String(formData.get('email')).trim().toLowerCase()) {
        return { error: 'Entre novamente para concluir o cadastro.', errorType: 'VALIDATION' };
    }
    const authUserId = user.id;
    const email = String(formData.get('email') || '').trim().toLowerCase();

    if (email.endsWith('@chegouentrega.com.br')) {
        return { error: 'Este domínio é reservado para acessos emitidos pela equipe.', errorType: 'VALIDATION' };
    }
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

            // Get Basic plan for trial
            const basicPlan = await tx.subscriptionPlan.findFirst({
                where: {
                    isActive: true,
                    OR: [
                        { name: { contains: 'Basic', mode: 'insensitive' } },
                        { name: { contains: 'Básico', mode: 'insensitive' } },
                    ]
                },
                orderBy: { displayOrder: 'asc' }
            });

            if (!basicPlan) {
                throw new Error('Nenhum plano ativo encontrado para criar trial');
            }

            // Create trial subscription (7 days)
            const now = new Date();
            const trialEndDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

            const subscription = await tx.subscription.create({
                data: {
                    condominiumId: condominium.id,
                    planId: basicPlan.id,
                    status: 'TRIAL',
                    billingPeriod: 'monthly',
                    renewalDate: trialEndDate,
                    currentPeriodStart: now,
                    currentPeriodEnd: trialEndDate,
                    autoRenew: true,
                },
            });

            return { condominium, admin, subscription, plan: basicPlan };
        });

        // Send welcome email
        try {
            // Dynamic import to prevent build-time analysis
            const { sendWelcomeEmail } = await import('@/lib/email');
            await sendWelcomeEmail({
                to: email,
                adminName,
                condominiumName,
                planName: result.plan.name,
                trialEndDate: new Date(result.subscription.currentPeriodEnd!).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                }),
                email,
            });
            console.log('Welcome email sent successfully for incomplete registration');
        } catch (emailError) {
            console.error('Failed to send welcome email for incomplete registration:', emailError);
        }

        revalidatePath('/admin');
        return {
            success: true as const,
            condominiumId: result.condominium.id,
            authUserId,
            planName: result.plan.name,
            trialEndDate: result.subscription.currentPeriodEnd!.toISOString(),
        };

    } catch (dbError: any) {
        console.error('Complete registration error:', dbError);
        return {
            error: 'Erro ao completar cadastro. Tente novamente.',
            errorType: 'DATABASE'
        };
    }
}
