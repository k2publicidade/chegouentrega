import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma, prisma } from '@/lib/prisma';
import { apartmentSchema } from '@/lib/validators';
import { z } from 'zod';
import { getAdminApiContext } from '@/lib/auth-api-context';

import { canCreateApartment } from '@/lib/subscription-limits';
import { trackApartmentCreated } from '@/services/usage-tracking-service';
import { withResidentCode } from '@/lib/resident-access';

// Force dynamic rendering - don't pre-render during build
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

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
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100); // Max 100
    const skip = (page - 1) * limit;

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

    // Execute count and findMany in parallel for better performance
    const [total, apartments] = await Promise.all([
      db.apartment.count({ where }),
      db.apartment.findMany({
        where,
        include: {
          _count: {
            select: { deliveries: true },
          },
        },
        orderBy: [{ block: 'asc' }, { number: 'asc' }],
        skip,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: apartments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + apartments.length < total,
      },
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

    // Check subscription limits
    const limitCheck = await canCreateApartment(context.condominiumId);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: limitCheck.message || 'Limite de apartamentos atingido',
          code: 'LIMIT_REACHED',
          limitInfo: {
            current: limitCheck.current,
            limit: limitCheck.limit,
            status: limitCheck.status,
          },
        },
        { status: 402 } // 402 Payment Required
      );
    }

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

    // Resident authentication uses the apartment code, independent of admin auth.
    const apartment = await withResidentCode((tx, accessCode) => tx.apartment.create({
      data: {
        condominiumId: context.condominiumId,
        number: validated.number,
        block: validated.block || null,
        residentName: validated.residentName ?? null,
        residentEmail: validated.residentEmail?.trim().toLowerCase() || null,
        residentPhone: validated.residentPhone ?? null,
        accessCode: accessCode,
        // Address fields for Smart Scan
        street: validated.street ?? null,
        streetNumber: validated.streetNumber ?? null,
        neighborhood: validated.neighborhood ?? null,
        cep: validated.cep ?? null,
        complement: validated.complement ?? null,
      },
    }));
    const accessCode = apartment.accessCode!;

    let emailAccepted = false;
    // Send access code email if resident email is provided
    if (validated.residentEmail) {
      try {
        // Get condominium name
        const condominium = await prisma.condominium.findUnique({
          where: { id: context.condominiumId },
          select: { name: true }
        });

        // Dynamic import to prevent build-time email module analysis
        const { sendAccessCodeEmail } = await import('@/lib/email');
        await sendAccessCodeEmail({
          to: validated.residentEmail,
          residentName: validated.residentName || 'Morador',
          apartmentNumber: validated.number,
          apartmentBlock: validated.block,
          accessCode: accessCode,
          condominiumName: condominium?.name || 'Condomínio'
        });
        emailAccepted = true;
      } catch (emailError) {
        console.error('Error sending access code email:', emailError);
        // Don't fail the apartment creation if email fails
      }
    }

    // Track apartment creation for usage statistics
    await trackApartmentCreated(context.condominiumId);

    return NextResponse.json(
      {
        success: true,
        data: apartment,
        emailAccepted,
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
