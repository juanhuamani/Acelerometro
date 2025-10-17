import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/latest-data?limit=60
// Endpoint optimizado para el dashboard en tiempo real
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '60');
    
    // Obtener los últimos datos de la sesión más reciente
    const result = await query(`
      SELECT 
        timestamp_ms,
        accel_x,
        accel_y,
        accel_z,
        gyro_x,
        gyro_y,
        gyro_z,
        pos_x,
        pos_y,
        pos_z
      FROM freefall_data 
      WHERE session_id = (
        SELECT session_id FROM sessions 
        ORDER BY timestamp DESC 
        LIMIT 1
      )
      ORDER BY timestamp_ms DESC
      LIMIT $1
    `, [limit]);
    
    // Invertir el orden para que sea cronológico
    const data = result.rows.reverse();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error al obtener últimos datos:', error);
    return NextResponse.json(
      { error: 'Error al obtener datos', details: String(error) },
      { status: 500 }
    );
  }
}

