import { cache } from 'react';
import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { adminLogin } from './admin-login';

export const getAdminProfile = cache(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return null;
    }

    const administrator = await prisma.administrator.findUnique({
        where: { authUserId: user.id, condominium: { active: true } },
        select: {
            id: true,
            authUserId: true,
            name: true,
            email: true,
            condominiumId: true,
            active: true,
        },
    });

    return administrator ? { ...administrator, email: adminLogin(administrator) } : null;
});
