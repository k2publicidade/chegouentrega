import { NextRequest, NextResponse } from "next/server";
import { getMasterApiContext } from "@/lib/master-auth";

export async function GET(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: {
        id: context.userId,
        email: context.email,
        name: context.name,
        role: context.role,
      },
    });
  } catch (error) {
    console.error("Erro ao verificar autenticação master:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
