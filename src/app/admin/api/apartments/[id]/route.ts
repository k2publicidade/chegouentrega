import { withResidentCode } from '@/lib/resident-access';
import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { apartmentSchema } from '@/lib/validators';
import { z } from 'zod';
import { getAdminApiContext } from '@/lib/auth-api-context';

// Force dynamic rendering to avoid ByteString errors with email content
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: {
    id: string;
  };
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = createTenantPrisma(context.condominiumId);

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
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = apartmentSchema.parse(body);

    const db = createTenantPrisma(context.condominiumId);

    const existing = await db.apartment.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Apartamento não encontrado' },
        { status: 404 }
      );
    }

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

    const residentEmail = validated.residentEmail?.trim().toLowerCase() || null;
    const changedResident = residentEmail !== (existing.residentEmail || null) ||
      (validated.residentName || null) !== (existing.residentName || null);
    const data = {
        number: validated.number,
        block: validated.block || null,
        residentName: validated.residentName || null,
        residentEmail,
        residentPhone: validated.residentPhone || null,
        // Address fields for Smart Scan
        street: validated.street || null,
        streetNumber: validated.streetNumber || null,
        neighborhood: validated.neighborhood || null,
        cep: validated.cep || null,
        complement: validated.complement || null,
    };
    const where = { id: params.id, condominiumId: context.condominiumId };
    const apartment = changedResident
      ? await withResidentCode((tx, accessCode) => tx.apartment.update({ where, data: { ...data, accessCode } }))
      : await db.apartment.update({ where, data });

    return NextResponse.json({
      success: true,
      data: apartment,
      codeChanged: changedResident,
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
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = createTenantPrisma(context.condominiumId);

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
