import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { apartmentSchema } from '@/lib/validators';
import { z } from 'zod';

interface RouteContext {
  params: {
    id: string;
  };
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    // Extract condominium ID from middleware-injected headers
    const condominiumId = request.headers.get('x-condominium-id');

    if (!condominiumId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(condominiumId);

    // Fetch apartment (tenant-scoped)
    const apartment = await db.apartment.findUnique({
      where: { id: params.id },
    });

    if (!apartment) {
      return NextResponse.json(
        { success: false, error: 'Apartamento não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: apartment,
    });
  } catch (error) {
    console.error('Apartment GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch apartment' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    // Extract condominium ID from middleware-injected headers
    const condominiumId = request.headers.get('x-condominium-id');

    if (!condominiumId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validated = apartmentSchema.parse(body);

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(condominiumId);

    // Check if apartment exists
    const existing = await db.apartment.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Apartamento não encontrado' },
        { status: 404 }
      );
    }

    // Check uniqueness if number or block changed
    if (
      validated.number !== existing.number ||
      validated.block !== existing.block
    ) {
      const duplicate = await db.apartment.findFirst({
        where: {
          number: validated.number,
          block: validated.block || null,
          id: { not: params.id },
        },
      });

      if (duplicate) {
        return NextResponse.json(
          {
            success: false,
            error: 'Já existe outro apartamento com este número e bloco',
          },
          { status: 400 }
        );
      }
    }

    // Update apartment
    const apartment = await db.apartment.update({
      where: { id: params.id },
      data: {
        number: validated.number,
        block: validated.block || null,
        residentName: validated.residentName || null,
        residentEmail: validated.residentEmail || null,
        residentPhone: validated.residentPhone || null,
      },
    });

    return NextResponse.json({
      success: true,
      data: apartment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Apartment PUT error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update apartment' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    // Extract condominium ID from middleware-injected headers
    const condominiumId = request.headers.get('x-condominium-id');

    if (!condominiumId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(condominiumId);

    // Check if apartment has deliveries
    const deliveryCount = await db.delivery.count({
      where: { apartmentId: params.id },
    });

    if (deliveryCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Não é possível deletar apartamento com ${deliveryCount} entrega(s) associada(s)`,
        },
        { status: 400 }
      );
    }

    // Delete apartment
    await db.apartment.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error('Apartment DELETE error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete apartment' },
      { status: 500 }
    );
  }
}
