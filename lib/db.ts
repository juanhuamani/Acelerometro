import { Pool, PoolConfig } from 'pg';

// Configuración de la conexión a PostgreSQL
const poolConfig: PoolConfig = {
  host: process.env.DB_HOST || '52.90.165.189',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'iotbd',
  user: process.env.DB_USER || 'iotbd',
  password: process.env.DB_PASSWORD || 'SoosIOT',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000, // 10 segundos para conexión remota
  query_timeout: 30000, // 30 segundos para queries
};

let pool: Pool | null = null;

export const getPool = (): Pool => {
  if (!pool) {
    pool = new Pool(poolConfig);
    
    pool.on('error', (err) => {
      console.error('Error inesperado en el pool de PostgreSQL', err);
    });
  }
  
  return pool;
};

export const query = async (text: string, params?: any[]) => {
  const pool = getPool();
  const start = Date.now();
  
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Query ejecutado', { text: text.substring(0, 100), duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Error ejecutando query', { text, error });
    throw error;
  }
};

export const closePool = async () => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};

