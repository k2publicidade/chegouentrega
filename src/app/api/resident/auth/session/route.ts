import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyResidentToken, ResidentJWTPayload } from '@/lib/resident-jwt';

// Re-export for backwards compatibility
export type ResidentSession = ResidentJWTPayload;

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('resident_session');

    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, error: 'Não autenticado', authenticated: false },
        { status: 401 }
      );
    }

    // Verify JWT token (checks signature, expiration, issuer, audience)
    const sessionData = verifyResidentToken(sessionCookie.value);

    if (!sessionData) {
      // Invalid or expired token, clear it
      cookieStore.delete('resident_session');
      return NextResponse.json(
        { success: false, error: 'Sessão inválida ou expirada', authenticated: false },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      data: sessionData,
    });
  } catch (error) {
    console.error('Session check error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao verificar sessão', authenticated: false },
      { status: 500 }
    );
  }
}
