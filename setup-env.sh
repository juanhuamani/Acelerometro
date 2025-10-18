#!/bin/bash
echo "Configurando variables de entorno..."
cat > .env.local << 'ENVEOF'
DB_HOST=13.220.97.201
DB_PORT=5432
DB_NAME=iotbd
DB_USER=iotbd
DB_PASSWORD=SoosIOT
ENVEOF
echo "✅ Archivo .env.local creado correctamente"
cat .env.local
