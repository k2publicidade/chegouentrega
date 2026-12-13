import { publicApiRateLimiter, getClientIp } from '@/lib/rate-limiter';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering - don't pre-render during build
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const check = await publicApiRateLimiter.consume('recover:' + getClientIp(request.headers));
    if (!check.allowed) return NextResponse.json({ error: 'Aguarde antes de tentar novamente.' }, { status: 429 });
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Email e obrigatorio' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Formato de email invalido' },
        { status: 400 }
      );
    }

    // Find apartment by resident email
    const apartment = await prisma.apartment.findFirst({
      where: {
        residentEmail: { equals: email.toLowerCase().trim(), mode: 'insensitive' },
        condominium: { active: true },
        active: true,
      },
      include: {
        condominium: true,
      },
    });

    // Always return success for security (don't reveal if email exists)
    // But only send email if apartment found
    // Re-send the current code. An unauthenticated request must never
    // invalidate the resident's only login method.
    if (apartment?.accessCode && apartment.residentEmail) {
      // Send recovery email (dynamic import to prevent build-time analysis)
      try {
        const { sendCodeRecoveryEmail } = await import('@/lib/email');
        await sendCodeRecoveryEmail({
          to: apartment.residentEmail,
          residentName: apartment.residentName || 'Morador',
          apartmentNumber: apartment.number,
          apartmentBlock: apartment.block || undefined,
          accessCode: apartment.accessCode,
          condominiumName: apartment.condominium.name,
        });
        console.log(`Recovery code sent to ${email}`);
      } catch (emailError) {
        console.error('Failed to send recovery email:', emailError);
        // Don't fail the request, just log the error
      }
    }
    return NextResponse.json({
      success: true,
      message: 'Se o email estiver cadastrado, voce recebera seu código de acesso.',
    });
  } catch (error: any) {
    console.error('Forgot code error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao processar solicitacao. Tente novamente.' },
      { status: 500 }
    );
  }
}
