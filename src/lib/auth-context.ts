import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { getAdminProfile } from '@/lib/admin-auth';

export type AdminContext = {
    userId: string;
    authUserId: string;
    condominiumId: string;
    email: string;
    name: string;
};

export type ResidentContext = {
    userId: string;
    authUserId: string;
    apartmentId: string;
    condominiumId: string;
    name: string;
};

/**
 * Get admin context from authenticated user.
 * Returns null if user is not authenticated or not an admin.
 */


export async function getAdminContext(): Promise<AdminContext | null> {
    const admin = await getAdminProfile();

    if (!admin || !admin.active) {
        return null;
    }

    return {
        userId: admin.id,
        authUserId: admin.authUserId,
        condominiumId: admin.condominiumId,
        email: admin.email,
        name: admin.name,
    };
}

/**
 * Get resident context from authenticated user.
 * Returns null if user is not authenticated or not a resident.
 */
export async function getResidentContext(): Promise<ResidentContext | null> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return null;
    }

    const resident = await prisma.resident.findUnique({
        where: { authUserId: user.id },
        select: {
            id: true,
            apartmentId: true,
            name: true,
            active: true,
            apartment: {
                select: {
                    condominiumId: true,
                },
            },
        },
    });

    if (!resident || !resident.active) {
        return null;
    }

    return {
        userId: resident.id,
        authUserId: user.id,
        apartmentId: resident.apartmentId,
        condominiumId: resident.apartment.condominiumId,
        name: resident.name,
    };
}
