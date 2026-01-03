import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json(
                { isAdmin: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Check if user exists in Administrator table
        const admin = await prisma.administrator.findUnique({
            where: { authUserId: user.id },
            select: {
                id: true,
                condominiumId: true,
                active: true,
            },
        });

        if (admin && admin.active) {
            return NextResponse.json({
                isAdmin: true,
                adminId: admin.id,
                condominiumId: admin.condominiumId
            });
        }

        return NextResponse.json({
            isAdmin: false,
            error: 'User is not a valid administrator'
        });

    } catch (error) {
        console.error('Auth check error:', error);
        return NextResponse.json(
            { isAdmin: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
