import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering - don't pre-render during build
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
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
        residentEmail: email.toLowerCase().trim(),
        active: true,
      },
      include: {
        condominium: true,
      },
    });

    // Always return success for security (don't reveal if email exists)
    // But only send email if apartment found
    if (apartment && apartment.condominium) {
      // Generate new 6-digit access code
      const newAccessCode = Math.floor(100000 + Math.random() * 900000).toString();

      // Update apartment with new code
      await prisma.apartment.update({
        where: { id: apartment.id },
        data: { accessCode: newAccessCode },
      });

      // Send recovery email (dynamic import to prevent build-time analysis)
      try {
        const { sendCodeRecoveryEmail } = await import('@/lib/email');
        await sendCodeRecoveryEmail({
          to: email,
          residentName: apartment.residentName || 'Morador',
          apartmentNumber: apartment.number,
          apartmentBlock: apartment.block || undefined,
          accessCode: newAccessCode,
          condominiumName: apartment.condominium.name,
        });
        console.log(`Recovery code sent to ${email}`);
      } catch (emailError) {
        console.error('Failed to send recovery email:', emailError);
        // Don't fail the request, just log the error
      }
    } else {
      // Log for debugging but don't reveal to user
      console.log(`Recovery requested for unknown email: ${email}`);
    }

    // Always return success message
    return NextResponse.json({
      success: true,
      message: 'Se o email estiver cadastrado, voce recebera um novo codigo de acesso.',
    });
  } catch (error: any) {
    console.error('Forgot code error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao processar solicitacao. Tente novamente.' },
      { status: 500 }
    );
  }
}
