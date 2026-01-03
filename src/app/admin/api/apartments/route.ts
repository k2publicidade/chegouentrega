import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { apartmentSchema } from '@/lib/validators';
import { z } from 'zod';
import { getAdminApiContext } from '@/lib/auth-api-context';

export async function GET(request: NextRequest) {
  try {
    // Get admin context from authenticated user
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(context.condominiumId);

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const activeParam = searchParams.get('active');

    // Build where clause
    const where: any = {};

    if (activeParam !== null) {
      where.active = activeParam === 'true';
    }

    if (search) {
      where.OR = [
        { number: { contains: search, mode: 'insensitive' } },
        { block: { contains: search, mode: 'insensitive' } },
        { residentName: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Fetch apartments with delivery count
    const apartments = await db.apartment.findMany({
      where,
      include: {
        _count: {
          select: { deliveries: true },
        },
      },
      orderBy: [{ block: 'asc' }, { number: 'asc' }],
    });

    return NextResponse.json({
      success: true,
      data: apartments,
    });
  } catch (error) {
    console.error('Apartments GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch apartments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get admin context from authenticated user
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validated = apartmentSchema.parse(body);

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(context.condominiumId);

    // Check uniqueness (number + block within condominium)
    const existing = await db.apartment.findFirst({
      where: {
        number: validated.number,
        block: validated.block || null,
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: 'Apartamento já existe com este número e bloco',
        },
        { status: 400 }
      );
    }

    // Create apartment (condominiumId auto-added by tenant client)
    const apartment = await db.apartment.create({
      data: {
        condominiumId: context.condominiumId,
        number: validated.number,
        block: validated.block ?? null,
        residentName: validated.residentName ?? null,
        residentEmail: validated.residentEmail ?? null,
        residentPhone: validated.residentPhone ?? null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: apartment,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Apartments POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create apartment' },
      { status: 500 }
    );
  }
}
