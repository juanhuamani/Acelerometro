import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/statistics?session_id=X
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('session_id');
    
    if (sessionId) {
      // Estadísticas de una sesión específica
      const result = await query(
        'SELECT * FROM session_statistics WHERE session_id = $1',
        [sessionId]
      );
      
      if (result.rows.length === 0) {
        return NextResponse.json(
          { error: 'Sesión no encontrada' },
          { status: 404 }
        );
      }
      
      return NextResponse.json(result.rows[0]);
    } else {
      // Estadísticas de todas las sesiones
      const result = await query(
        'SELECT * FROM session_statistics ORDER BY timestamp DESC LIMIT 50'
      );
      
      return NextResponse.json(result.rows);
    }
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return NextResponse.json(
      { error: 'Error al obtener estadísticas', details: String(error) },
      { status: 500 }
    );
  }
}

