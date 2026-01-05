import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext, logAuditAction } from "@/lib/master-auth";
import { z } from "zod";

const createInvoiceSchema = z.object({
  subscriptionId: z.string().min(1, "Subscription ID é obrigatório"),
  amount: z.number().positive("Valor deve ser positivo"),
  tax: z.number().min(0).default(0),
  discount: z.number().min(0).default(0),
  dueDate: z.string().transform((str) => new Date(str)),
  notes: z.string().optional(),
});

// GET - List all invoices with filters
export async function GET(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const condominiumId = searchParams.get("condominiumId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    if (condominiumId) {
      where.subscription = {
        condominiumId,
      };
    }

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: {
          subscription: {
            include: {
              condominium: {
                select: {
                  id: true,
                  name: true,
                  adminEmail: true,
                },
              },
              plan: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
        orderBy: { issuedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.invoice.count({ where }),
    ]);

    return NextResponse.json({
      invoices,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Erro ao listar faturas:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// POST - Create a new invoice
export async function POST(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = createInvoiceSchema.parse(body);

    // Check if subscription exists
    const subscription = await prisma.subscription.findUnique({
      where: { id: validatedData.subscriptionId },
      include: { condominium: true },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: "Assinatura não encontrada" },
        { status: 404 }
      );
    }

    // Generate invoice number
    const lastInvoice = await prisma.invoice.findFirst({
      orderBy: { invoiceNumber: "desc" },
    });

    const lastNumber = lastInvoice
      ? parseInt(lastInvoice.invoiceNumber.replace("INV-", ""))
      : 0;
    const invoiceNumber = `INV-${String(lastNumber + 1).padStart(6, "0")}`;

    const totalAmount = validatedData.amount + validatedData.tax - validatedData.discount;

    const invoice = await prisma.invoice.create({
      data: {
        subscriptionId: validatedData.subscriptionId,
        invoiceNumber,
        amount: validatedData.amount,
        tax: validatedData.tax,
        discount: validatedData.discount,
        totalAmount,
        dueDate: validatedData.dueDate,
        notes: validatedData.notes,
      },
      include: {
        subscription: {
          include: {
            condominium: true,
          },
        },
      },
    });

    await logAuditAction(
      context.userId,
      "INVOICE_CREATED",
      "Invoice",
      invoice.id,
      `Fatura ${invoiceNumber} criada para ${subscription.condominium.name}`,
      {
        afterValue: invoice,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Erro ao criar fatura:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
