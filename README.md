
# Sistema de Detección de Caída Libre

Dashboard web en tiempo real para monitoreo de sensores IMU (Acelerómetro + Giroscopio) en experimentos de caída libre.

## 🚀 Características

- ✅ Visualización en tiempo real de datos de acelerómetro y giroscopio
- ✅ Gráficos interactivos con Recharts
- ✅ Almacenamiento en PostgreSQL
- ✅ API REST con Next.js
- ✅ Backend Flask para recepción de datos desde Arduino/ESP32
- ✅ Arquitectura con Docker Compose

## 📦 Tecnologías

- **Frontend:** Next.js 15, React 18, TypeScript, TailwindCSS
- **Backend:** Flask (Python) + Next.js API Routes
- **Base de Datos:** PostgreSQL 15
- **Visualización:** Recharts
- **Contenedores:** Docker & Docker Compose

## 🏗️ Arquitectura

```
Arduino/ESP32 (IMU Sensors)
    ↓ [POST CSV data]
Flask API (Puerto 5000)
    ↓
PostgreSQL (Puerto 5432)
    ↓
Next.js API Routes
    ↓
Dashboard Web (Puerto 3000)
```

## 🛠️ Instalación

### 1. Clonar el repositorio

```bash
git clone <tu-repo>
cd DEKODING
```

### 2. Instalar dependencias de Node.js

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env.local
```

Editar `.env.local` con tus credenciales de PostgreSQL:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=freefall_db
DB_USER=postgres
DB_PASSWORD=postgres
```

### 4. Iniciar servicios con Docker Compose

```bash
# Levantar PostgreSQL y Flask API
docker-compose up -d

# Verificar que están corriendo
docker ps
```

### 5. Inicializar la base de datos

```bash
# Ejecutar el script de inicialización
docker exec -i freefall_postgres psql -U postgres -d freefall_db < init_db.sql
```

### 6. Iniciar el dashboard Next.js

```bash
npm run dev
```

El dashboard estará disponible en: **http://localhost:3000**

## 📡 Endpoints API

### Backend Flask (Puerto 5000)

#### POST /freefall
Recibe datos CSV desde Arduino/ESP32

**Formato CSV:**
```csv
session_id,timestamp,accelX,accelY,accelZ,gyroX,gyroY,gyroZ,posX,posY,posZ
1,1234567890,0.5,0.3,9.8,0.1,0.2,0.3,0.0,0.0,0.0
```

**Ejemplo con curl:**
```bash
curl -X POST http://localhost:5000/freefall \
  -H "Content-Type: text/csv" \
  --data-binary @data.csv
```

### Next.js API Routes (Puerto 3000)

#### GET /api/sessions
Obtener todas las sesiones de captura

#### GET /api/freefall-data?session_id=1&limit=1000
Obtener datos de caída libre de una sesión específica

#### GET /api/latest-data?limit=60
Obtener los últimos N datos de la sesión más reciente (para dashboard en tiempo real)

#### GET /api/statistics?session_id=1
Obtener estadísticas calculadas de una sesión

## 📊 Esquema de Base de Datos

### Tabla: `sessions`
Almacena información de cada sesión de captura
- `session_id` (PK)
- `timestamp`
- `total_samples`
- `duration_ms`
- `notes`

### Tabla: `freefall_data`
Almacena datos de sensores IMU
- `id` (PK)
- `session_id` (FK)
- `timestamp_ms`
- `accel_x, accel_y, accel_z` (acelerómetro)
- `gyro_x, gyro_y, gyro_z` (giroscopio)
- `pos_x, pos_y, pos_z` (posición calculada)

### Vista: `session_statistics`
Estadísticas calculadas automáticamente:
- Muestras totales
- Magnitudes de aceleración (min, max, avg)
- Altura máxima/mínima
- Rotación promedio/máxima

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build

# Iniciar producción
npm run start

# Linting
npm run lint
```

## 🐳 Comandos Docker

```bash
# Levantar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down

# Reconstruir contenedores
docker-compose up -d --build

# Acceder a PostgreSQL
docker exec -it freefall_postgres psql -U postgres -d freefall_db
```

## 📝 Uso con Arduino/ESP32

Configurar tu Arduino/ESP32 para enviar datos POST al endpoint Flask:

```cpp
// Ejemplo básico
#include <WiFi.h>
#include <HTTPClient.h>

const char* serverUrl = "http://192.168.1.100:5000/freefall";

void sendData(int sessionId, long timestamp, float ax, float ay, float az, 
              float gx, float gy, float gz, float px, float py, float pz) {
  HTTPClient http;
  http.begin(serverUrl);
  http.addHeader("Content-Type", "text/csv");
  
  String csvData = "session_id,timestamp,accelX,accelY,accelZ,gyroX,gyroY,gyroZ,posX,posY,posZ\n";
  csvData += String(sessionId) + "," + String(timestamp) + ",";
  csvData += String(ax) + "," + String(ay) + "," + String(az) + ",";
  csvData += String(gx) + "," + String(gy) + "," + String(gz) + ",";
  csvData += String(px) + "," + String(py) + "," + String(pz);
  
  int httpCode = http.POST(csvData);
  http.end();
}
```

## 🐛 Troubleshooting

### Error de conexión a PostgreSQL
```bash
# Verificar que PostgreSQL está corriendo
docker ps | grep postgres

# Ver logs de PostgreSQL
docker logs freefall_postgres
```

### Puerto ya en uso
```bash
# Cambiar puertos en docker-compose.yml si es necesario
ports:
  - "5433:5432"  # Usar 5433 en lugar de 5432
```

### Datos no aparecen en el dashboard
1. Verificar que los servicios están corriendo
2. Verificar que la base de datos está inicializada
3. Revisar los logs de Next.js para errores de API
4. Verificar que hay datos en la base de datos:
   ```bash
   docker exec -it freefall_postgres psql -U postgres -d freefall_db -c "SELECT COUNT(*) FROM freefall_data;"
   ```

## 📄 Licencia

MIT License

## 👨‍💻 Autor

Desarrollado para el proyecto DEKODING - Sistema de Detección de Caída Libre

