import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/freefall-data?session_id=X&limit=100
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('session_id');
    const limit = parseInt(searchParams.get('limit') || '1000');
    
    let queryText: string;
    let params: any[];
    
    if (sessionId) {
      // Obtener datos de una sesión específica
      queryText = `
        SELECT 
          id,
          session_id,
          timestamp_ms,
          accel_x,
          accel_y,
          accel_z,
          gyro_x,
          gyro_y,
          gyro_z,
          pos_x,
          pos_y,
          pos_z,
          created_at
        FROM freefall_data 
        WHERE session_id = $1
        ORDER BY timestamp_ms ASC
        LIMIT $2
      `;
      params = [sessionId, limit];
    } else {
      // Obtener los últimos datos (para dashboard en tiempo real)
      queryText = `
        SELECT 
          id,
          session_id,
          timestamp_ms,
          accel_x,
          accel_y,
          accel_z,
          gyro_x,
          gyro_y,
          gyro_z,
          pos_x,
          pos_y,
          pos_z,
          created_at
        FROM freefall_data 
        ORDER BY created_at DESC
        LIMIT $1
      `;
      params = [limit];
    }
    
    const result = await query(queryText, params);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error al obtener datos de caída libre:', error);
    return NextResponse.json(
      { error: 'Error al obtener datos', details: String(error) },
      { status: 500 }
    );
  }
}

