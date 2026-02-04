import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { generateResidentToken, ResidentJWTPayload } from '@/lib/resident-jwt';
import { publicApiRateLimiter, getClientIp } from '@/lib/rate-limiter';

// Rate limiter específico para login: 5 tentativas por minuto por IP
const loginRateLimiter = publicApiRateLimiter;

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting to prevent brute force attacks
    const clientIp = getClientIp(request.headers);
    const rateLimitResult = await loginRateLimiter.consume(`login:${clientIp}`);

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Muitas tentativas de login. Aguarde um momento.',
          retryAfter: rateLimitResult.retryAfter,
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimitResult.retryAfter || 60),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }

    const body = await request.json();
    let { accessCode } = body;

    // Ensure accessCode is a string
    if (typeof accessCode === 'number') {
      accessCode = accessCode.toString();
    }

    if (!accessCode || typeof accessCode !== 'string' || accessCode.length !== 6) {
      return NextResponse.json(
        { success: false, error: 'Código de acesso deve ter 6 dígitos' },
        { status: 400 }
      );
    }

    // Find apartment by access code
    const apartment = await prisma.apartment.findFirst({
      where: {
        accessCode: accessCode,
        active: true,
      },
      include: {
        condominium: true,
      },
    });

    if (!apartment) {
      return NextResponse.json(
        { success: false, error: 'Código de acesso inválido' },
        { status: 401 }
      );
    }

    // CRITICAL: Check if condominium exists to prevent 500 error
    if (!apartment.condominium) {
      console.error(`ORPHANED APARTMENT FOUND: ID ${apartment.id}, Number ${apartment.number}`);
      return NextResponse.json(
        { success: false, error: 'Erro de integridade: Apartamento sem condomínio vinculado. Contate o suporte.' },
        { status: 500 }
      );
    }

    // Create session data with typed payload
    const sessionData: ResidentJWTPayload = {
      apartmentId: apartment.id,
      condominiumId: apartment.condominiumId,
      apartmentNumber: apartment.number,
      apartmentBlock: apartment.block,
      residentName: apartment.residentName,
      residentEmail: apartment.residentEmail,
      condominiumName: apartment.condominium.name,
      isResident: true,
      loginAt: new Date().toISOString(),
    };

    // Generate secure JWT token (signed and tamper-proof)
    const sessionToken = generateResidentToken(sessionData);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('resident_session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return NextResponse.json({
      success: true,
      data: {
        apartmentNumber: apartment.number,
        apartmentBlock: apartment.block,
        residentName: apartment.residentName,
        condominiumName: apartment.condominium.name,
      },
    });
  } catch (error: any) {
    console.error('Resident login error:', error);
    // Return specific error message to help debugging
    return NextResponse.json(
      {
        success: false,
        error: `Erro ao processar login: ${error.message || 'Erro desconhecido'}`,
        details: process.env.NODE_ENV === 'development' ? JSON.stringify(error) : undefined
      },
      { status: 500 }
    );
  }
}
