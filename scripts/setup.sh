#!/bin/bash

echo "🚀 Configurando Sistema de Detección de Caída Libre..."
echo ""

# Colores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar que Docker está instalado
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker no está instalado${NC}"
    echo "Por favor instala Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

# Verificar que Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose no está instalado${NC}"
    echo "Por favor instala Docker Compose: https://docs.docker.com/compose/install/"
    exit 1
fi

# Verificar que npm está instalado
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm no está instalado${NC}"
    echo "Por favor instala Node.js: https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✅ Todas las dependencias del sistema están instaladas${NC}"
echo ""

# Paso 1: Crear .env.local si no existe
if [ ! -f .env.local ]; then
    echo -e "${YELLOW}📝 Creando archivo .env.local...${NC}"
    cp .env.example .env.local
    echo -e "${GREEN}✅ Archivo .env.local creado${NC}"
else
    echo -e "${GREEN}✅ Archivo .env.local ya existe${NC}"
fi
echo ""

# Paso 2: Levantar servicios Docker
echo -e "${YELLOW}🐳 Levantando servicios Docker...${NC}"
docker-compose up -d

# Esperar a que PostgreSQL esté listo
echo -e "${YELLOW}⏳ Esperando a que PostgreSQL esté listo...${NC}"
sleep 10

# Verificar que PostgreSQL está corriendo
if docker ps | grep -q freefall_postgres; then
    echo -e "${GREEN}✅ PostgreSQL está corriendo${NC}"
else
    echo -e "${RED}❌ Error: PostgreSQL no está corriendo${NC}"
    exit 1
fi
echo ""

# Paso 3: Inicializar base de datos
echo -e "${YELLOW}🗄️  Inicializando base de datos...${NC}"
docker exec -i freefall_postgres psql -U postgres -d freefall_db < init_db.sql

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Base de datos inicializada correctamente${NC}"
else
    echo -e "${RED}❌ Error al inicializar la base de datos${NC}"
    exit 1
fi
echo ""

# Paso 4: Instalar dependencias de Node.js
echo -e "${YELLOW}📦 Instalando dependencias de Node.js...${NC}"
npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Dependencias instaladas correctamente${NC}"
else
    echo -e "${RED}❌ Error al instalar dependencias${NC}"
    exit 1
fi
echo ""

# Paso 5: Insertar datos de prueba (opcional)
echo -e "${YELLOW}🧪 ¿Deseas insertar datos de prueba? (s/n)${NC}"
read -r response
if [[ "$response" =~ ^([sS][iI]|[sS])$ ]]; then
    echo -e "${YELLOW}📊 Insertando datos de prueba...${NC}"
    docker exec -i freefall_postgres psql -U postgres -d freefall_db <<EOF
-- Crear sesión de prueba
INSERT INTO sessions (timestamp, total_samples, duration_ms, notes) 
VALUES (NOW(), 50, 5000, 'Sesión de prueba automática');

-- Insertar 50 datos de prueba con valores simulados
INSERT INTO freefall_data (session_id, timestamp_ms, accel_x, accel_y, accel_z, gyro_x, gyro_y, gyro_z, pos_x, pos_y, pos_z)
SELECT 
    1,
    1000 + (gs.id * 100),
    0.5 + (RANDOM() * 2),
    0.3 + (RANDOM() * 2),
    9.8 - (gs.id * 0.1),
    RANDOM() * 0.5,
    RANDOM() * 0.5,
    RANDOM() * 0.5,
    gs.id * 0.01,
    gs.id * 0.01,
    gs.id * 0.05
FROM generate_series(1, 50) AS gs(id);
EOF
    echo -e "${GREEN}✅ Datos de prueba insertados${NC}"
fi
echo ""

# Resumen final
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✨ ¡Configuración completada con éxito! ✨${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${YELLOW}📝 Próximos pasos:${NC}"
echo ""
echo -e "1️⃣  Iniciar el dashboard:"
echo -e "   ${GREEN}npm run dev${NC}"
echo ""
echo -e "2️⃣  Abrir en el navegador:"
echo -e "   ${GREEN}http://localhost:3000${NC}"
echo ""
echo -e "3️⃣  La API Flask está en:"
echo -e "   ${GREEN}http://localhost:5000${NC}"
echo ""
echo -e "${YELLOW}📊 Servicios corriendo:${NC}"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""
echo -e "${YELLOW}💡 Comandos útiles:${NC}"
echo -e "   ${GREEN}docker-compose logs -f${NC}     Ver logs"
echo -e "   ${GREEN}docker-compose down${NC}        Detener servicios"
echo -e "   ${GREEN}npm run dev${NC}                Iniciar dashboard"
echo ""

