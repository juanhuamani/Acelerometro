# 📡 Documentación de API

## Backend Flask (Puerto 5000)

### POST /freefall

Endpoint para recibir datos de sensores IMU desde Arduino/ESP32.

**URL:** `http://localhost:5000/freefall`

**Método:** `POST`

**Content-Type:** `text/csv`

**Formato del CSV:**

```csv
session_id,timestamp,accelX,accelY,accelZ,gyroX,gyroY,gyroZ,posX,posY,posZ
1,1000,0.5,0.3,9.8,0.1,0.2,0.3,0.0,0.0,0.0
1,1100,0.6,0.4,9.7,0.2,0.3,0.4,0.1,0.1,0.1
```

**Campos:**

| Campo | Tipo | Unidad | Descripción |
|-------|------|--------|-------------|
| session_id | int | - | ID de la sesión de captura |
| timestamp | bigint | ms | Timestamp en milisegundos desde inicio |
| accelX | float | m/s² | Aceleración en eje X |
| accelY | float | m/s² | Aceleración en eje Y |
| accelZ | float | m/s² | Aceleración en eje Z |
| gyroX | float | rad/s | Velocidad angular en eje X |
| gyroY | float | rad/s | Velocidad angular en eje Y |
| gyroZ | float | rad/s | Velocidad angular en eje Z |
| posX | float | m | Posición en eje X |
| posY | float | m | Posición en eje Y |
| posZ | float | m | Posición en eje Z (altura) |

**Respuesta Exitosa:**

```
Status: 200 OK
Body: "Data stored successfully"
```

**Respuesta de Error:**

```
Status: 500 Internal Server Error
Body: "Error: [mensaje de error]"
```

**Ejemplo con curl:**

```bash
curl -X POST http://localhost:5000/freefall \
  -H "Content-Type: text/csv" \
  --data-binary @data.csv
```

**Ejemplo con Python:**

```python
import requests

csv_data = """session_id,timestamp,accelX,accelY,accelZ,gyroX,gyroY,gyroZ,posX,posY,posZ
1,1000,0.5,0.3,9.8,0.1,0.2,0.3,0.0,0.0,0.0
1,1100,0.6,0.4,9.7,0.2,0.3,0.4,0.1,0.1,0.1"""

response = requests.post(
    'http://localhost:5000/freefall',
    data=csv_data,
    headers={'Content-Type': 'text/csv'}
)

print(response.status_code, response.text)
```

**Ejemplo con Arduino/ESP32:**

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

void sendSensorData(int sessionId, long timestamp, 
                    float ax, float ay, float az,
                    float gx, float gy, float gz,
                    float px, float py, float pz) {
  HTTPClient http;
  http.begin("http://192.168.1.100:5000/freefall");
  http.addHeader("Content-Type", "text/csv");
  
  String csvData = "session_id,timestamp,accelX,accelY,accelZ,gyroX,gyroY,gyroZ,posX,posY,posZ\n";
  csvData += String(sessionId) + "," + String(timestamp) + ",";
  csvData += String(ax, 3) + "," + String(ay, 3) + "," + String(az, 3) + ",";
  csvData += String(gx, 3) + "," + String(gy, 3) + "," + String(gz, 3) + ",";
  csvData += String(px, 3) + "," + String(py, 3) + "," + String(pz, 3);
  
  int httpCode = http.POST(csvData);
  
  if (httpCode == 200) {
    Serial.println("✅ Datos enviados correctamente");
  } else {
    Serial.printf("❌ Error: %d\n", httpCode);
  }
  
  http.end();
}
```

---

## Next.js API Routes (Puerto 3000)

### GET /api/sessions

Obtener todas las sesiones registradas.

**URL:** `http://localhost:3000/api/sessions`

**Método:** `GET`

**Respuesta:**

```json
[
  {
    "session_id": 1,
    "timestamp": "2025-10-17T22:30:00.000Z",
    "total_samples": 100,
    "duration_ms": 5000,
    "notes": "Prueba 1",
    "created_at": "2025-10-17T22:30:00.000Z",
    "updated_at": "2025-10-17T22:30:00.000Z"
  }
]
```

---

### GET /api/freefall-data

Obtener datos de caída libre.

**URL:** `http://localhost:3000/api/freefall-data`

**Método:** `GET`

**Parámetros de Query:**

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| session_id | int | No | ID de sesión específica |
| limit | int | No | Número máximo de registros (default: 1000) |

**Ejemplos:**

```bash
# Obtener últimos 100 datos de todas las sesiones
curl http://localhost:3000/api/freefall-data?limit=100

# Obtener todos los datos de sesión 1
curl http://localhost:3000/api/freefall-data?session_id=1
```

**Respuesta:**

```json
[
  {
    "id": 1,
    "session_id": 1,
    "timestamp_ms": 1000,
    "accel_x": 0.5,
    "accel_y": 0.3,
    "accel_z": 9.8,
    "gyro_x": 0.1,
    "gyro_y": 0.2,
    "gyro_z": 0.3,
    "pos_x": 0.0,
    "pos_y": 0.0,
    "pos_z": 0.0,
    "created_at": "2025-10-17T22:30:00.000Z"
  }
]
```

---

### GET /api/latest-data

Obtener los últimos datos de la sesión más reciente (optimizado para dashboard).

**URL:** `http://localhost:3000/api/latest-data`

**Método:** `GET`

**Parámetros de Query:**

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| limit | int | No | Número de registros (default: 60) |

**Ejemplo:**

```bash
curl http://localhost:3000/api/latest-data?limit=60
```

**Respuesta:**

```json
[
  {
    "timestamp_ms": 1000,
    "accel_x": 0.5,
    "accel_y": 0.3,
    "accel_z": 9.8,
    "gyro_x": 0.1,
    "gyro_y": 0.2,
    "gyro_z": 0.3,
    "pos_x": 0.0,
    "pos_y": 0.0,
    "pos_z": 0.0
  }
]
```

---

### GET /api/statistics

Obtener estadísticas calculadas de sesiones.

**URL:** `http://localhost:3000/api/statistics`

**Método:** `GET`

**Parámetros de Query:**

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| session_id | int | No | ID de sesión específica |

**Ejemplos:**

```bash
# Estadísticas de todas las sesiones
curl http://localhost:3000/api/statistics

# Estadísticas de sesión específica
curl http://localhost:3000/api/statistics?session_id=1
```

**Respuesta (sesión específica):**

```json
{
  "session_id": 1,
  "timestamp": "2025-10-17T22:30:00.000Z",
  "total_samples": 100,
  "duration_ms": 5000,
  "duration_seconds": 5.0,
  "actual_samples": 100,
  "avg_accel_magnitude": 9.85,
  "min_accel_magnitude": 0.15,
  "max_accel_magnitude": 10.2,
  "max_height": 2.5,
  "min_height": 0.0,
  "avg_rotation": 1.2,
  "max_rotation": 3.5
}
```

---

## Códigos de Error

| Código | Descripción |
|--------|-------------|
| 200 | OK - Solicitud exitosa |
| 201 | Created - Recurso creado |
| 400 | Bad Request - Datos inválidos |
| 404 | Not Found - Recurso no encontrado |
| 500 | Internal Server Error - Error del servidor |

---

## Rate Limiting

Actualmente no hay límites de tasa implementados. Para producción, considera implementar rate limiting en Nginx o usando middleware como `express-rate-limit`.

---

## CORS

Las APIs de Next.js están configuradas para permitir solicitudes desde cualquier origen en desarrollo. Para producción, configura CORS apropiadamente en `next.config.mjs`.

---

## Autenticación

Actualmente no hay autenticación implementada. Para producción, considera implementar:

- JWT tokens
- API keys
- OAuth 2.0
- Basic Auth con HTTPS

---

## WebSockets (Futura mejora)

Para datos en tiempo real más eficientes, considera implementar WebSockets:

```javascript
// Cliente
const ws = new WebSocket('ws://localhost:3000/api/realtime');
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Nuevo dato:', data);
};

// Servidor
// Implementar con socket.io o ws
```

