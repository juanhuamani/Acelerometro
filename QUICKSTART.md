# 🚀 Guía Rápida de Inicio

## Paso 1: Levantar los servicios Docker

```bash
docker-compose up -d
```

Esto iniciará:
- PostgreSQL en puerto 5432
- Flask API en puerto 5000

## Paso 2: Inicializar la base de datos

```bash
docker exec -i freefall_postgres psql -U postgres -d freefall_db < init_db.sql
```

## Paso 3: Instalar dependencias de Next.js

```bash
npm install
```

## Paso 4: Iniciar el dashboard

```bash
npm run dev
```

## Paso 5: Abrir el navegador

Visita: **http://localhost:3000**

---

## 🧪 Probar el sistema con datos de prueba

### Opción 1: Insertar datos directamente en PostgreSQL

```bash
docker exec -it freefall_postgres psql -U postgres -d freefall_db
```

Luego ejecuta:

```sql
-- Crear una sesión
INSERT INTO sessions (timestamp, total_samples, duration_ms, notes) 
VALUES (NOW(), 100, 10000, 'Sesión de prueba');

-- Insertar datos de prueba
INSERT INTO freefall_data (session_id, timestamp_ms, accel_x, accel_y, accel_z, gyro_x, gyro_y, gyro_z, pos_x, pos_y, pos_z)
VALUES 
  (1, 1000, 0.5, 0.3, 9.8, 0.1, 0.2, 0.3, 0.0, 0.0, 0.0),
  (1, 1100, 0.6, 0.4, 9.7, 0.2, 0.3, 0.4, 0.1, 0.1, 0.1),
  (1, 1200, 0.7, 0.5, 9.6, 0.3, 0.4, 0.5, 0.2, 0.2, 0.2);
```

### Opción 2: Enviar datos a través de la API Flask

Crear un archivo `test_data.csv`:

```csv
session_id,timestamp,accelX,accelY,accelZ,gyroX,gyroY,gyroZ,posX,posY,posZ
1,1000,0.5,0.3,9.8,0.1,0.2,0.3,0.0,0.0,0.0
1,1100,0.6,0.4,9.7,0.2,0.3,0.4,0.1,0.1,0.1
1,1200,0.7,0.5,9.6,0.3,0.4,0.5,0.2,0.2,0.2
```

Enviar con curl:

```bash
curl -X POST http://localhost:5000/freefall \
  -H "Content-Type: text/csv" \
  --data-binary @test_data.csv
```

---

## 📊 Verificar que todo funciona

1. **Verificar servicios Docker:**
   ```bash
   docker ps
   ```
   Deberías ver `freefall_postgres` y `freefall_flask`

2. **Verificar datos en PostgreSQL:**
   ```bash
   docker exec -it freefall_postgres psql -U postgres -d freefall_db -c "SELECT COUNT(*) FROM freefall_data;"
   ```

3. **Verificar API Flask:**
   ```bash
   curl http://localhost:5000/freefall
   ```

4. **Verificar Next.js API:**
   ```bash
   curl http://localhost:3000/api/latest-data?limit=10
   ```

---

## 🛑 Detener servicios

```bash
# Detener Docker
docker-compose down

# Detener Next.js
Ctrl + C en la terminal donde corre npm run dev
```

---

## 🔧 Reiniciar base de datos

Si necesitas empezar desde cero:

```bash
# Detener servicios
docker-compose down

# Borrar volumen de datos
docker volume rm dekoding_postgres_data

# Levantar de nuevo
docker-compose up -d

# Reinicializar
docker exec -i freefall_postgres psql -U postgres -d freefall_db < init_db.sql
```

