import { createServerClient } from '@supabase/ssr';
import { prisma } from '@/lib/prisma';
import { NextRequest } from 'next/server';

export type AdminApiContext = {
    userId: string;
    authUserId: string;
    condominiumId: string;
};

export type ResidentApiContext = {
    userId: string;
    authUserId: string;
    apartmentId: string;
    condominiumId: string;
};

/**
 * Get admin context from request for API routes.
 * Returns null if user is not authenticated or not an admin.
 */
export async function getAdminApiContext(request: NextRequest): Promise<AdminApiContext | null> {
    let response = { cookies: request.cookies };

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll() {
                    // API routes don't set cookies here
                },
            },
        }
    );

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return null;
    }

    const admin = await prisma.administrator.findUnique({
        where: { authUserId: user.id, condominium: { active: true } },
        select: {
            id: true,
            condominiumId: true,
            active: true,
        },
    });

    if (!admin || !admin.active) {
        return null;
    }

    return {
        userId: admin.id,
        authUserId: user.id,
        condominiumId: admin.condominiumId,
    };
}

/**
 * Get resident context from request for API routes.
 * Returns null if user is not authenticated or not a resident.
 */
export async function getResidentApiContext(request: NextRequest): Promise<ResidentApiContext | null> {
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll() {
                    // API routes don't set cookies here
                },
            },
        }
    );

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return null;
    }

    const resident = await prisma.resident.findUnique({
        where: { authUserId: user.id },
        select: {
            id: true,
            apartmentId: true,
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
    };
}
