import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

async function getAdminContext() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    const admin = await prisma.administrator.findUnique({
        where: { authUserId: user.id },
        select: { id: true, condominiumId: true, active: true },
    });

    if (!admin || !admin.active) return null;

    return admin;
}

export async function GET() {
    try {
        const admin = await getAdminContext();
        if (!admin) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        let settings = await prisma.condominiumSettings.findUnique({
            where: { condominiumId: admin.condominiumId },
        });

        // Initialize settings if they don't exist
        if (!settings) {
            settings = await prisma.condominiumSettings.create({
                data: {
                    condominiumId: admin.condominiumId,
                    notifyResidentOnArrival: true,
                    allowResidentPickup: true,
                    reminderFrequency: 3,
                    maxStorageDays: 30,
                },
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error('Settings GET error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const admin = await getAdminContext();
        if (!admin) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            notifyResidentOnArrival,
            allowResidentPickup,
            reminderFrequency,
            maxStorageDays,
            customMessage
        } = body;

        const settings = await prisma.condominiumSettings.upsert({
            where: { condominiumId: admin.condominiumId },
            update: {
                notifyResidentOnArrival: notifyResidentOnArrival !== undefined ? notifyResidentOnArrival : undefined,
                allowResidentPickup: allowResidentPickup !== undefined ? allowResidentPickup : undefined,
                reminderFrequency: reminderFrequency !== undefined ? Number(reminderFrequency) : undefined,
                maxStorageDays: maxStorageDays !== undefined ? Number(maxStorageDays) : undefined,
                customMessage: customMessage !== undefined ? customMessage : undefined,
            },
            create: {
                condominiumId: admin.condominiumId,
                notifyResidentOnArrival: notifyResidentOnArrival ?? true,
                allowResidentPickup: allowResidentPickup ?? true,
                reminderFrequency: reminderFrequency ? Number(reminderFrequency) : 3,
                maxStorageDays: maxStorageDays ? Number(maxStorageDays) : 30,
                customMessage: customMessage || null,
            },
        });

        return NextResponse.json(settings);
    } catch (error) {
        console.error('Settings PATCH error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
