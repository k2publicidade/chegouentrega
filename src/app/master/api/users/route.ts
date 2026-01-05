import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext, logAuditAction } from "@/lib/master-auth";
import { z } from "zod";

const createUserSchema = z.object({
  email: z.string().email("Email inválido"),
  name: z.string().min(1, "Nome é obrigatório"),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "VIEWER"]).default("ADMIN"),
  permissions: z.array(z.string()).default(["manage:condominiums", "manage:invoices"]),
});

// GET - List all master admins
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
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      prisma.masterAdmin.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          lastLoginAt: true,
          active: true,
          permissions: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.masterAdmin.count({ where }),
    ]);

    return NextResponse.json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Erro ao listar usuários:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// POST - Create a new master admin (invite)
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
    const validatedData = createUserSchema.parse(body);

    // Check if email already exists
    const existingUser = await prisma.masterAdmin.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Este email já está em uso" },
        { status: 400 }
      );
    }

    // Create user with temporary authUserId (will be updated after Supabase invite)
    // In production, this would integrate with Supabase Auth to send invite
    const tempAuthId = `pending_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const user = await prisma.masterAdmin.create({
      data: {
        authUserId: tempAuthId,
        email: validatedData.email,
        name: validatedData.name,
        role: validatedData.role,
        permissions: validatedData.permissions,
        active: false, // Will be activated after accepting invite
      },
    });

    await logAuditAction(
      context.userId,
      "USER_INVITED",
      "MasterAdmin",
      user.id,
      `Usuário ${validatedData.name} (${validatedData.email}) convidado como ${validatedData.role}`,
      {
        afterValue: user,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Erro ao criar usuário:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
