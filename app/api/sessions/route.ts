import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/sessions - Obtener todas las sesiones
export async function GET() {
  try {
    const result = await query(
      'SELECT * FROM sessions ORDER BY timestamp DESC LIMIT 50'
    );
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error al obtener sesiones:', error);
    return NextResponse.json(
      { error: 'Error al obtener sesiones', details: String(error) },
      { status: 500 }
    );
  }
}

