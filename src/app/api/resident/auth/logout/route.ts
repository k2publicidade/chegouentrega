import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();

    // Clear resident session cookie
    cookieStore.delete('resident_session');

    return NextResponse.json({
      success: true,
      message: 'Logout realizado com sucesso',
    });
  } catch (error) {
    console.error('Resident logout error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao processar logout' },
      { status: 500 }
    );
  }
}
