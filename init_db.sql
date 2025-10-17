-- ============================================================================
-- SCRIPT DE INICIALIZACIÓN - BASE DE DATOS POSTGRESQL
-- Sistema de Detección de Caída Libre
-- ============================================================================

-- Crear extensiones útiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla de sesiones
CREATE TABLE IF NOT EXISTS sessions (
    session_id SERIAL PRIMARY KEY,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total_samples INTEGER DEFAULT 0,
    duration_ms INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de datos de caída libre
CREATE TABLE IF NOT EXISTS freefall_data (
    id SERIAL PRIMARY KEY,
    session_id INTEGER NOT NULL,
    timestamp_ms BIGINT NOT NULL,
    accel_x REAL,
    accel_y REAL,
    accel_z REAL,
    gyro_x REAL,
    gyro_y REAL,
    gyro_z REAL,
    pos_x REAL,
    pos_y REAL,
    pos_z REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES sessions(session_id) ON DELETE CASCADE
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_freefall_session_id ON freefall_data(session_id);
CREATE INDEX IF NOT EXISTS idx_freefall_timestamp ON freefall_data(timestamp_ms);
CREATE INDEX IF NOT EXISTS idx_sessions_timestamp ON sessions(timestamp);

-- Vista para estadísticas por sesión
CREATE OR REPLACE VIEW session_statistics AS
SELECT 
    s.session_id,
    s.timestamp,
    s.total_samples,
    s.duration_ms,
    s.duration_ms / 1000.0 AS duration_seconds,
    COUNT(f.id) AS actual_samples,
    AVG(SQRT(f.accel_x^2 + f.accel_y^2 + f.accel_z^2)) AS avg_accel_magnitude,
    MIN(SQRT(f.accel_x^2 + f.accel_y^2 + f.accel_z^2)) AS min_accel_magnitude,
    MAX(SQRT(f.accel_x^2 + f.accel_y^2 + f.accel_z^2)) AS max_accel_magnitude,
    MAX(f.pos_z) AS max_height,
    MIN(f.pos_z) AS min_height,
    AVG(SQRT(f.gyro_x^2 + f.gyro_y^2 + f.gyro_z^2)) AS avg_rotation,
    MAX(SQRT(f.gyro_x^2 + f.gyro_y^2 + f.gyro_z^2)) AS max_rotation
FROM sessions s
LEFT JOIN freefall_data f ON s.session_id = f.session_id
GROUP BY s.session_id, s.timestamp, s.total_samples, s.duration_ms;

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para sessions
CREATE TRIGGER update_sessions_updated_at
    BEFORE UPDATE ON sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insertar datos de ejemplo (opcional para testing)
-- COMMENT: Descomentar para insertar datos de prueba
/*
INSERT INTO sessions (timestamp, total_samples, duration_ms, notes) 
VALUES 
    (CURRENT_TIMESTAMP - INTERVAL '1 hour', 85, 10320, 'Sesión de prueba 1'),
    (CURRENT_TIMESTAMP - INTERVAL '30 minutes', 85, 10300, 'Sesión de prueba 2');
*/

-- Otorgar permisos al usuario
GRANT ALL PRIVILEGES ON DATABASE freefall_db TO freefall_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO freefall_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO freefall_user;

-- Comentarios en tablas
COMMENT ON TABLE sessions IS 'Almacena información de sesiones de captura de datos';
COMMENT ON TABLE freefall_data IS 'Almacena datos de sensores IMU durante caída libre';
COMMENT ON VIEW session_statistics IS 'Vista con estadísticas calculadas por sesión';

-- Mensaje de confirmación
DO $$
BEGIN
    RAISE NOTICE 'Base de datos inicializada correctamente';
    RAISE NOTICE 'Tablas creadas: sessions, freefall_data';
    RAISE NOTICE 'Vista creada: session_statistics';
    RAISE NOTICE 'Índices y triggers configurados';
END $$;
