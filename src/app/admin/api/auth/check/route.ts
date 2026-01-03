import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            console.warn('Auth check: No user found in Supabase');
            return NextResponse.json(
                { isAdmin: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        console.log(`Auth check: Checking for admin with authUserId: ${user.id}`);

        // Check if user exists in Administrator table
        const admin = await prisma.administrator.findUnique({
            where: { authUserId: user.id },
            select: {
                id: true,
                email: true,
                condominiumId: true,
                active: true,
                name: true,
            },
        });

        if (!admin) {
            console.warn(`Auth check: No administrator found for authUserId: ${user.id}, email: ${user.email}`);
            // Debug: Check if there are any administrators at all
            const allAdmins = await prisma.administrator.findMany({
                select: { authUserId: true, email: true, active: true }
            });
            console.log(`Available administrators in database: ${JSON.stringify(allAdmins)}`);

            return NextResponse.json({
                isAdmin: false,
                error: 'Administrator record not found'
            });
        }

        if (!admin.active) {
            console.warn(`Auth check: Administrator found but not active - ID: ${admin.id}, email: ${admin.email}`);
            return NextResponse.json({
                isAdmin: false,
                error: 'Administrator is inactive'
            });
        }

        console.log(`Auth check: Valid administrator found - ID: ${admin.id}, name: ${admin.name}, condominium: ${admin.condominiumId}`);

        return NextResponse.json({
            isAdmin: true,
            adminId: admin.id,
            condominiumId: admin.condominiumId,
            adminName: admin.name,
            adminEmail: admin.email
        });

    } catch (error) {
        console.error('Auth check error:', error);
        console.error('Error details:', {
            message: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined
        });

        return NextResponse.json(
            { isAdmin: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
