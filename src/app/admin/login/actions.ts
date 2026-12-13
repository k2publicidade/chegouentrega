'use server';

import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { loginSchema, type LoginInput } from '@/lib/validators';
import { resolveAdminLogin } from '@/lib/admin-login';

export type LoginState = {
    error?: string;
    success?: boolean;
};

export async function loginAction(prevState: LoginState, formData: FormData): Promise<LoginState> {
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = formData.get('password') as string;

    // Validate input
    const validationResult = loginSchema.safeParse({ email, password });
    if (!validationResult.success) {
        return { error: 'Dados inválidos. Verifique seu email e senha.' };
    }

    const supabase = createClient();

    try {
        const identity = await resolveAdminLogin(email);
        const denied = { error: 'E-mail ou senha incorretos.' };
        if (!identity) return denied;
        const { data: { user }, error: signInError } = await supabase.auth.signInWithPassword({
            email: identity.email,
            password,
        });

        if (signInError || !user) return denied;
        if (user.id !== identity.authUserId) {
            await supabase.auth.signOut();
            return denied;
        }

        // 2. Check Admin Profile in Database
        const admin = await prisma.administrator.findUnique({
            where: { authUserId: user.id, condominium: { active: true } },
            select: { active: true },
        });

        if (!admin) {
            // User exists in Auth but not in our DB as Admin
            await supabase.auth.signOut();
            return { error: 'Este usuario não é um administrador.' };
        }

        if (!admin.active) {
            await supabase.auth.signOut();
            return { error: 'Esta conta de administrador está inativa.' };
        }

        // 3. Success - Redirect will throw internally, so we don't return state
    } catch (error) {
        if ((error as any)?.digest?.startsWith?.('NEXT_REDIRECT')) {
            throw error;
        }
        console.error('Login action error:', error);
        return { error: 'Ocorreu um erro inesperado. Tente novamente.' };
    }

    // Redirect outside try/catch to maintain the redirect response behavior
    redirect('/admin');
}
