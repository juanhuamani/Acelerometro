// Tipos basados en el esquema de init_db.sql

export interface Session {
  session_id: number;
  timestamp: Date;
  total_samples: number;
  duration_ms: number;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface FreefallData {
  id: number;
  session_id: number;
  timestamp_ms: number;
  accel_x: number | null;
  accel_y: number | null;
  accel_z: number | null;
  gyro_x: number | null;
  gyro_y: number | null;
  gyro_z: number | null;
  pos_x: number | null;
  pos_y: number | null;
  pos_z: number | null;
  created_at: Date;
}

export interface SessionStatistics {
  session_id: number;
  timestamp: Date;
  total_samples: number;
  duration_ms: number;
  duration_seconds: number;
  actual_samples: number;
  avg_accel_magnitude: number | null;
  min_accel_magnitude: number | null;
  max_accel_magnitude: number | null;
  max_height: number | null;
  min_height: number | null;
  avg_rotation: number | null;
  max_rotation: number | null;
}

// Tipos para el dashboard
export interface DashboardData {
  timestamp_ms: number;
  accel_x: number;
  accel_y: number;
  accel_z: number;
  gyro_x: number;
  gyro_y: number;
  gyro_z: number;
  pos_x: number;
  pos_y: number;
  pos_z: number;
}

