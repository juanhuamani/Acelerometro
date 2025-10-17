"use client"

import { useEffect, useState } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"

interface SensorData {
  timestamp_ms: number
  accel_x: number
  accel_y: number
  accel_z: number
  gyro_x: number
  gyro_y: number
  gyro_z: number
  pos_x: number
  pos_y: number
  pos_z: number
}

interface AccelerometerData {
  timestamp: number
  x: number
  y: number
  z: number
}

interface GyroscopeData {
  timestamp: number
  x: number
  y: number
  z: number
}

export default function Dashboard() {
  const [accelData, setAccelData] = useState<AccelerometerData[]>([])
  const [gyroData, setGyroData] = useState<GyroscopeData[]>([])
  const [currentReading, setCurrentReading] = useState<SensorData | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchLatestData = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/latest-data?limit=60')
      
      if (!response.ok) {
        throw new Error('Error al obtener datos del servidor')
      }
      
      const data: SensorData[] = await response.json()
      
      if (data && data.length > 0) {
        // Convertir datos para acelerómetro
        const accelDataConverted = data.map((d) => ({
          timestamp: d.timestamp_ms,
          x: d.accel_x || 0,
          y: d.accel_y || 0,
          z: d.accel_z || 0,
        }))
        
        // Convertir datos para giroscopio
        const gyroDataConverted = data.map((d) => ({
          timestamp: d.timestamp_ms,
          x: d.gyro_x || 0,
          y: d.gyro_y || 0,
          z: d.gyro_z || 0,
        }))
        
        setAccelData(accelDataConverted)
        setGyroData(gyroDataConverted)
        setCurrentReading(data[data.length - 1])
        setIsConnected(true)
      } else {
        setIsConnected(false)
        setError('No hay datos disponibles')
      }
    } catch (err) {
      console.error('Error al cargar datos:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
      setIsConnected(false)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Cargar datos iniciales
    fetchLatestData()
    
    // Actualizar cada 2 segundos
    const interval = setInterval(() => {
      fetchLatestData()
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  const getMaxValue = (data: AccelerometerData[] | GyroscopeData[], axis: "x" | "y" | "z") => {
    if (data.length === 0) return 0
    return Math.max(...data.map((d) => Math.abs(d[axis])))
  }

  const getAvgValue = (data: AccelerometerData[] | GyroscopeData[], axis: "x" | "y" | "z") => {
    if (data.length === 0) return 0
    const sum = data.reduce((acc, d) => acc + d[axis], 0)
    return (sum / data.length).toFixed(2)
  }

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Sistema de Detección de Caída Libre
              </h1>
              <p className="text-muted-foreground mt-2">
                Monitoreo en tiempo real de sensores IMU (Acelerómetro + Giroscopio)
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                onClick={fetchLatestData} 
                disabled={isLoading}
                variant="outline"
                size="sm"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Actualizar
              </Button>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
                <span className="text-sm text-muted-foreground">
                  {isConnected ? "Conectado" : "Desconectado"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="bg-destructive/10 border-destructive">
            <CardContent className="pt-6">
              <p className="text-destructive text-sm">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Current Accelerometer Readings */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Acelerómetro (m/s²)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { axis: "accel_x" as const, label: "Aceleración X", color: "text-chart-1" },
              { axis: "accel_y" as const, label: "Aceleración Y", color: "text-chart-2" },
              { axis: "accel_z" as const, label: "Aceleración Z", color: "text-chart-3" },
            ].map(({ axis, label, color }) => (
              <Card key={axis} className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className={`text-3xl font-bold ${color}`}>
                    {currentReading ? currentReading[axis]?.toFixed(2) || "0.00" : "0.00"}
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>Máx: {getMaxValue(accelData, axis.split('_')[1] as "x" | "y" | "z").toFixed(2)}</p>
                    <p>Promedio: {getAvgValue(accelData, axis.split('_')[1] as "x" | "y" | "z")}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Current Gyroscope Readings */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Giroscopio (rad/s)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { axis: "gyro_x" as const, label: "Rotación X", color: "text-orange-500" },
              { axis: "gyro_y" as const, label: "Rotación Y", color: "text-purple-500" },
              { axis: "gyro_z" as const, label: "Rotación Z", color: "text-pink-500" },
            ].map(({ axis, label, color }) => (
              <Card key={axis} className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className={`text-3xl font-bold ${color}`}>
                    {currentReading ? currentReading[axis]?.toFixed(2) || "0.00" : "0.00"}
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>Máx: {getMaxValue(gyroData, axis.split('_')[1] as "x" | "y" | "z").toFixed(2)}</p>
                    <p>Promedio: {getAvgValue(gyroData, axis.split('_')[1] as "x" | "y" | "z")}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Accelerometer Line Chart */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Acelerómetro en Tiempo Real</CardTitle>
              <CardDescription>Últimos {accelData.length} registros</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={accelData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="timestamp"
                    stroke="var(--muted-foreground)"
                    tickFormatter={formatTimestamp}
                  />
                  <YAxis stroke="var(--muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "var(--foreground)" }}
                    labelFormatter={formatTimestamp}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="x"
                    stroke="var(--chart-1)"
                    dot={false}
                    isAnimationActive={false}
                    name="Accel X"
                  />
                  <Line
                    type="monotone"
                    dataKey="y"
                    stroke="var(--chart-2)"
                    dot={false}
                    isAnimationActive={false}
                    name="Accel Y"
                  />
                  <Line
                    type="monotone"
                    dataKey="z"
                    stroke="var(--chart-3)"
                    dot={false}
                    isAnimationActive={false}
                    name="Accel Z"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Gyroscope Line Chart */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Giroscopio en Tiempo Real</CardTitle>
              <CardDescription>Últimos {gyroData.length} registros</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={gyroData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="timestamp"
                    stroke="var(--muted-foreground)"
                    tickFormatter={formatTimestamp}
                  />
                  <YAxis stroke="var(--muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "var(--foreground)" }}
                    labelFormatter={formatTimestamp}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="x"
                    stroke="#f97316"
                    dot={false}
                    isAnimationActive={false}
                    name="Gyro X"
                  />
                  <Line
                    type="monotone"
                    dataKey="y"
                    stroke="#a855f7"
                    dot={false}
                    isAnimationActive={false}
                    name="Gyro Y"
                  />
                  <Line
                    type="monotone"
                    dataKey="z"
                    stroke="#ec4899"
                    dot={false}
                    isAnimationActive={false}
                    name="Gyro Z"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Acceleration Magnitude */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Magnitud de Aceleración</CardTitle>
              <CardDescription>Valor total de aceleración</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart
                  data={accelData.map((d) => ({
                    ...d,
                    magnitude: Math.sqrt(d.x ** 2 + d.y ** 2 + d.z ** 2),
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="timestamp"
                    stroke="var(--muted-foreground)"
                    tickFormatter={formatTimestamp}
                  />
                  <YAxis stroke="var(--muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "var(--foreground)" }}
                    labelFormatter={formatTimestamp}
                  />
                  <Area
                    type="monotone"
                    dataKey="magnitude"
                    stroke="var(--accent)"
                    fill="var(--accent)"
                    fillOpacity={0.3}
                    isAnimationActive={false}
                    name="Magnitud"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Position Chart */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Posición 3D</CardTitle>
              <CardDescription>Posición calculada (X, Y, Z)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-64 bg-muted/20 rounded-lg border border-border">
                <div className="text-center space-y-4">
                  <div className="text-4xl font-bold text-accent">
                    {currentReading
                      ? Math.sqrt(
                          (currentReading.pos_x || 0) ** 2 +
                          (currentReading.pos_y || 0) ** 2 +
                          (currentReading.pos_z || 0) ** 2
                        ).toFixed(2)
                      : "0.00"}
                  </div>
                  <p className="text-sm text-muted-foreground">Distancia total (metros)</p>
                  <div className="grid grid-cols-3 gap-4 pt-4">
                    {[
                      { label: "X", value: currentReading?.pos_x?.toFixed(2) || "0.00" },
                      { label: "Y", value: currentReading?.pos_y?.toFixed(2) || "0.00" },
                      { label: "Z", value: currentReading?.pos_z?.toFixed(2) || "0.00" },
                    ].map(({ label, value }) => (
                      <div key={label} className="space-y-1">
                        <p className="text-xs text-muted-foreground">{label}</p>
                        <p className="text-lg font-semibold text-foreground">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Summary */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Estadísticas de la Sesión Actual</CardTitle>
            <CardDescription>Resumen de los datos capturados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Total de Muestras</p>
                <p className="text-2xl font-bold">{accelData.length}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Aceleración Máxima</p>
                <p className="text-2xl font-bold">
                  {Math.max(
                    getMaxValue(accelData, "x"),
                    getMaxValue(accelData, "y"),
                    getMaxValue(accelData, "z")
                  ).toFixed(2)} m/s²
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Rotación Máxima</p>
                <p className="text-2xl font-bold">
                  {Math.max(
                    getMaxValue(gyroData, "x"),
                    getMaxValue(gyroData, "y"),
                    getMaxValue(gyroData, "z")
                  ).toFixed(2)} rad/s
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Altura Máxima</p>
                <p className="text-2xl font-bold">
                  {currentReading?.pos_z?.toFixed(2) || "0.00"} m
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
