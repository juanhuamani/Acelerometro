#!/usr/bin/env python3
"""
Script para generar y enviar datos de prueba al sistema de detección de caída libre.
Simula un Arduino/ESP32 enviando datos de sensores IMU.
"""

import requests
import time
import math
import random

# Configuración
FLASK_URL = "http://localhost:5000/freefall"
SESSION_ID = 1
SAMPLES = 100
DELAY_MS = 50  # 50ms entre muestras = 20Hz

def generate_freefall_data(sample_num, total_samples):
    """
    Genera datos simulados de caída libre.
    
    Durante la caída:
    - La aceleración en Z disminuye (de 9.8 a ~0)
    - Hay rotación en los 3 ejes
    - La posición Z aumenta (altura)
    """
    # Timestamp en milisegundos
    timestamp = sample_num * DELAY_MS
    
    # Progreso de la caída (0.0 a 1.0)
    progress = sample_num / total_samples
    
    # Aceleración: inicia en ~9.8 m/s² y baja a ~0 durante caída libre
    accel_x = random.uniform(-0.5, 0.5) + math.sin(progress * 2 * math.pi) * 0.3
    accel_y = random.uniform(-0.5, 0.5) + math.cos(progress * 2 * math.pi) * 0.3
    accel_z = 9.8 * (1 - progress) + random.uniform(-0.2, 0.2)
    
    # Giroscopio: rotación durante la caída
    gyro_x = math.sin(progress * 4 * math.pi) * 2.0 + random.uniform(-0.3, 0.3)
    gyro_y = math.cos(progress * 3 * math.pi) * 1.5 + random.uniform(-0.3, 0.3)
    gyro_z = math.sin(progress * 5 * math.pi) * 1.0 + random.uniform(-0.2, 0.2)
    
    # Posición: aumenta con el tiempo (caída)
    # v = g*t, s = 0.5*g*t²
    t = timestamp / 1000.0  # convertir a segundos
    pos_x = 0.0 + random.uniform(-0.01, 0.01)
    pos_y = 0.0 + random.uniform(-0.01, 0.01)
    pos_z = 0.5 * 9.8 * t * t  # altura calculada
    
    return {
        'session_id': SESSION_ID,
        'timestamp': timestamp,
        'accel_x': round(accel_x, 3),
        'accel_y': round(accel_y, 3),
        'accel_z': round(accel_z, 3),
        'gyro_x': round(gyro_x, 3),
        'gyro_y': round(gyro_y, 3),
        'gyro_z': round(gyro_z, 3),
        'pos_x': round(pos_x, 3),
        'pos_y': round(pos_y, 3),
        'pos_z': round(pos_z, 3)
    }

def send_batch_data(data_list):
    """Envía un batch de datos en formato CSV al servidor Flask."""
    
    # Crear CSV
    csv_lines = ["session_id,timestamp,accelX,accelY,accelZ,gyroX,gyroY,gyroZ,posX,posY,posZ"]
    
    for data in data_list:
        line = f"{data['session_id']},{data['timestamp']},"
        line += f"{data['accel_x']},{data['accel_y']},{data['accel_z']},"
        line += f"{data['gyro_x']},{data['gyro_y']},{data['gyro_z']},"
        line += f"{data['pos_x']},{data['pos_y']},{data['pos_z']}"
        csv_lines.append(line)
    
    csv_data = '\n'.join(csv_lines)
    
    # Enviar al servidor
    try:
        response = requests.post(
            FLASK_URL,
            data=csv_data,
            headers={'Content-Type': 'text/csv'}
        )
        
        if response.status_code == 200:
            return True
        else:
            print(f"❌ Error: {response.status_code} - {response.text}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Error de conexión: {e}")
        return False

def main():
    print("🚀 Generador de Datos de Caída Libre")
    print("=" * 50)
    print(f"📊 Sesión ID: {SESSION_ID}")
    print(f"📈 Muestras: {SAMPLES}")
    print(f"⏱️  Frecuencia: {1000/DELAY_MS} Hz")
    print(f"🎯 Endpoint: {FLASK_URL}")
    print("=" * 50)
    print()
    
    # Verificar conexión
    print("🔍 Verificando conexión con el servidor...")
    try:
        requests.get("http://localhost:5000/", timeout=2)
        print("✅ Servidor Flask está disponible")
    except:
        print("❌ No se puede conectar al servidor Flask")
        print("   Asegúrate de que docker-compose está corriendo:")
        print("   docker-compose up -d")
        return
    
    print()
    print("📡 Generando y enviando datos...")
    print()
    
    batch_size = 10  # Enviar 10 muestras a la vez
    batch = []
    
    for i in range(SAMPLES):
        # Generar datos
        data = generate_freefall_data(i, SAMPLES)
        batch.append(data)
        
        # Enviar cuando el batch esté lleno
        if len(batch) >= batch_size:
            if send_batch_data(batch):
                progress = (i + 1) / SAMPLES * 100
                print(f"✅ Enviado batch [{i-batch_size+1}-{i+1}] - Progreso: {progress:.1f}%")
            else:
                print(f"❌ Error enviando batch [{i-batch_size+1}-{i+1}]")
            
            batch = []
            time.sleep(0.1)  # Pequeña pausa entre batches
    
    # Enviar batch final si queda algo
    if batch:
        if send_batch_data(batch):
            print(f"✅ Enviado batch final [{SAMPLES-len(batch)+1}-{SAMPLES}]")
        else:
            print(f"❌ Error enviando batch final")
    
    print()
    print("=" * 50)
    print("✨ ¡Datos enviados exitosamente!")
    print()
    print("📊 Puedes ver los datos en:")
    print("   http://localhost:3000")
    print()
    print("💡 Para verificar en la base de datos:")
    print("   docker exec -it freefall_postgres psql -U postgres -d freefall_db")
    print("   SELECT COUNT(*) FROM freefall_data WHERE session_id = 1;")
    print()

if __name__ == "__main__":
    main()

