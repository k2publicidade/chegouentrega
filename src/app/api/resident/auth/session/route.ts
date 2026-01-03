import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export interface ResidentSession {
  apartmentId: string;
  condominiumId: string;
  apartmentNumber: string;
  apartmentBlock: string | null;
  residentName: string | null;
  residentEmail: string | null;
  condominiumName: string;
  isResident: boolean;
  loginAt: string;
}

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

    try {
      const sessionData: ResidentSession = JSON.parse(
        Buffer.from(sessionCookie.value, 'base64').toString('utf-8')
      );

      return NextResponse.json({
        success: true,
        authenticated: true,
        data: sessionData,
      });
    } catch (e) {
      // Invalid session, clear it
      cookieStore.delete('resident_session');
      return NextResponse.json(
        { success: false, error: 'Sessão inválida', authenticated: false },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Session check error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao verificar sessão', authenticated: false },
      { status: 500 }
    );
  }
}
