import { NextRequest, NextResponse } from "next/server";
import { getMasterApiContext, logAuditAction } from "@/lib/master-auth";
import { prisma } from "@/lib/prisma";

// GET - Get system settings and current user info
export async function GET(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    // Get current user
    const currentUser = await prisma.masterAdmin.findUnique({
      where: { id: context.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        permissions: true,
        lastLoginAt: true,
        passwordChangedAt: true,
        createdAt: true,
      },
    });

    // Get system stats
    const [
      totalCondominiums,
      totalDeliveries,
      totalAdministrators,
      totalResidents,
      totalPlans,
      activePlans,
    ] = await Promise.all([
      prisma.condominium.count(),
      prisma.delivery.count(),
      prisma.administrator.count(),
      prisma.resident.count(),
      prisma.subscriptionPlan.count(),
      prisma.subscriptionPlan.count({ where: { isActive: true } }),
    ]);

    // Get database info (simplified)
    const systemInfo = {
      version: "1.0.0",
      environment: process.env.NODE_ENV || "development",
      databaseProvider: "PostgreSQL",
      authProvider: "Supabase",
    };

    // Feature flags (could be stored in DB in production)
    const featureFlags = {
      emailNotifications: true,
      smsNotifications: false,
      webhooks: false,
      apiAccess: true,
      advancedReports: true,
      multiLanguage: false,
    };

    // Email settings (masked for security)
    const emailSettings = {
      smtpHost: process.env.SMTP_HOST ? `${process.env.SMTP_HOST.substring(0, 10)}...` : "Não configurado",
      smtpPort: process.env.SMTP_PORT || "587",
      smtpUser: process.env.SMTP_USER ? `${process.env.SMTP_USER.substring(0, 5)}...` : "Não configurado",
      fromEmail: process.env.SMTP_FROM || "noreply@chegauentrega.com",
    };

    return NextResponse.json({
      currentUser,
      systemStats: {
        totalCondominiums,
        totalDeliveries,
        totalAdministrators,
        totalResidents,
        totalPlans,
        activePlans,
      },
      systemInfo,
      featureFlags,
      emailSettings,
    });
  } catch (error) {
    console.error("Erro ao buscar configurações:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// PUT - Update settings (feature flags, etc)
export async function PUT(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const body = await request.json();

    // In production, these would be saved to a settings table
    // For now, just log the action
    await logAuditAction(
      context.userId,
      "SETTINGS_UPDATED",
      "Settings",
      "system",
      "Configurações do sistema atualizadas",
      {
        afterValue: body,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({
      success: true,
      message: "Configurações atualizadas com sucesso",
    });
  } catch (error) {
    console.error("Erro ao atualizar configurações:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
