import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/admin/billing/invoices/[id]
 * Returns full invoice data for PDF generation
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // Authenticate user
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    // Await params
    const params = await context.params;
    const invoiceId = params.id;

    // Get admin data
    const administrator = await prisma.administrator.findUnique({
      where: { authUserId: user.id },
      select: {
        condominiumId: true,
      },
    });

    if (!administrator) {
      return NextResponse.json(
        { error: 'Administrador não encontrado' },
        { status: 404 }
      );
    }

    // Get invoice with all relations
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        subscription: {
          include: {
            plan: true,
            condominium: {
              select: {
                name: true,
                adminEmail: true,
              },
            },
          },
        },
      },
    });

    if (!invoice) {
      return NextResponse.json(
        { error: 'Fatura não encontrada' },
        { status: 404 }
      );
    }

    // Verify that invoice belongs to admin's condominium
    if (invoice.subscription.condominiumId !== administrator.condominiumId) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 403 }
      );
    }

    return NextResponse.json(invoice);
  } catch (error) {
    console.error('Error fetching invoice:', error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Erro ao buscar fatura';

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
