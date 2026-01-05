import { createServerClient } from '@supabase/ssr';
import { prisma } from '@/lib/prisma';
import { NextRequest } from 'next/server';

export type MasterApiContext = {
    userId: string;
    authUserId: string;
    email: string;
    name: string;
    role: string;
    permissions: string[];
};

/**
 * Get master admin context from request for API routes.
 * Returns null if user is not authenticated or not a master admin.
 */
export async function getMasterApiContext(request: NextRequest): Promise<MasterApiContext | null> {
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

    const masterAdmin = await prisma.masterAdmin.findUnique({
        where: { authUserId: user.id },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            permissions: true,
            active: true,
        },
    });

    if (!masterAdmin || !masterAdmin.active) {
        return null;
    }

    // Update last login
    await prisma.masterAdmin.update({
        where: { id: masterAdmin.id },
        data: { lastLoginAt: new Date() },
    });

    return {
        userId: masterAdmin.id,
        authUserId: user.id,
        email: masterAdmin.email,
        name: masterAdmin.name,
        role: masterAdmin.role,
        permissions: masterAdmin.permissions,
    };
}

/**
 * Check if master admin has a specific permission
 */
export function hasPermission(context: MasterApiContext, permission: string): boolean {
    return context.permissions.includes('manage:all') || context.permissions.includes(permission);
}

/**
 * Log an audit action
 */
export async function logAuditAction(
    masterAdminId: string | null,
    action: string,
    entityType: string,
    entityId: string,
    description: string,
    options?: {
        beforeValue?: unknown;
        afterValue?: unknown;
        ipAddress?: string;
        userAgent?: string;
        status?: string;
    }
) {
    return prisma.auditLog.create({
        data: {
            masterAdminId,
            action,
            entityType,
            entityId,
            description,
            beforeValue: options?.beforeValue ? JSON.parse(JSON.stringify(options.beforeValue)) : null,
            afterValue: options?.afterValue ? JSON.parse(JSON.stringify(options.afterValue)) : null,
            ipAddress: options?.ipAddress,
            userAgent: options?.userAgent,
            status: options?.status || 'SUCCESS',
        },
    });
}
