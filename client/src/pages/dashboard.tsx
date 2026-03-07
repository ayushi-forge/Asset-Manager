import { useBatches } from "@/hooks/use-smartbatch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { Activity, Battery, Factory, Target, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { data: batches, isLoading, isError } = useBatches();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl bg-card/50" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[400px] w-full rounded-2xl bg-card/50" />
          <Skeleton className="h-[400px] w-full rounded-2xl bg-card/50" />
        </div>
      </div>
    );
  }

  if (isError || !batches) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <AlertCircle className="h-16 w-16 text-destructive/50 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Data Unavailable</h2>
        <p className="text-muted-foreground">Unable to load dashboard data. Ensure backend is connected.</p>
      </div>
    );
  }

  // Calculate summaries
  const totalBatches = batches.length;
  const avgEnergy = totalBatches ? batches.reduce((acc, b) => acc + b.energy, 0) / totalBatches : 0;
  const avgCarbon = totalBatches ? batches.reduce((acc, b) => acc + b.carbon, 0) / totalBatches : 0;
  const avgYield = totalBatches ? batches.reduce((acc, b) => acc + b.yieldRate, 0) / totalBatches : 0;

  // Format data for charts
  const chartData = [...batches].sort((a, b) => a.batchId - b.batchId).slice(-20); // last 20 batches

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card/90 backdrop-blur-md border border-white/10 p-3 rounded-lg shadow-xl shadow-black/50">
          <p className="text-white font-medium mb-1">Batch #{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm font-medium">
              {entry.name}: {entry.value.toFixed(2)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-display font-bold mb-2">System Overview</h1>
        <p className="text-muted-foreground">Real-time metrics and industrial KPIs across all processing batches.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass-panel hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Batches</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold">{totalBatches.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Batches analyzed to date</p>
          </CardContent>
        </Card>

        <Card className="glass-panel hover-elevate delay-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Energy</CardTitle>
            <Battery className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold text-amber-500">{avgEnergy.toFixed(1)} <span className="text-lg">kWh</span></div>
            <p className="text-xs text-muted-foreground mt-1">Per production cycle</p>
          </CardContent>
        </Card>

        <Card className="glass-panel hover-elevate delay-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Carbon</CardTitle>
            <Factory className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold text-green-500">{avgCarbon.toFixed(1)} <span className="text-lg">kg</span></div>
            <p className="text-xs text-muted-foreground mt-1">CO2 equivalent</p>
          </CardContent>
        </Card>

        <Card className="glass-panel hover-elevate delay-300">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Yield Rate</CardTitle>
            <Target className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold text-blue-400">{avgYield.toFixed(1)}<span className="text-lg">%</span></div>
            <p className="text-xs text-muted-foreground mt-1">Usable product output</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {totalBatches > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>Energy & Carbon Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="batchId" 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} 
                      tickMargin={10}
                    />
                    <YAxis 
                      yAxisId="left" 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} 
                    />
                    <YAxis 
                      yAxisId="right" 
                      orientation="right" 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} 
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Line yAxisId="left" type="monotone" dataKey="energy" name="Energy (kWh)" stroke="#f59e0b" strokeWidth={3} dot={{ r: 3, fill: '#f59e0b', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                    <Line yAxisId="right" type="monotone" dataKey="carbon" name="Carbon (kg)" stroke="#22c55e" strokeWidth={3} dot={{ r: 3, fill: '#22c55e', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>Production Yield</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="batchId" 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} 
                      tickMargin={10}
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} 
                      domain={['dataMin - 2', 'dataMax + 2']}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="yieldRate" name="Yield Rate (%)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
