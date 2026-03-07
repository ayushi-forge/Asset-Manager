import { useAnalyzeBatch } from "@/hooks/use-smartbatch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Fingerprint, Zap, Factory, Target, TrendingDown, TrendingUp, Thermometer, Gauge, ArrowRight
} from "lucide-react";
import { useState, useEffect } from "react";

// Normally we'd fetch the saved golden signature or rely on the response from the analysis mutation.
// To ensure the page always shows something if data exists, we'll auto-run global analysis on mount
// if we don't have data, or rely on a generic fetch endpoint if one existed. 
// Since schema dictates POST /api/analyze_batch returns the AnalysisResponse, we'll call it once.

export default function GoldenSignaturePage() {
  const analyzeMutation = useAnalyzeBatch();
  const [hasRun, setHasRun] = useState(false);

  useEffect(() => {
    if (!hasRun && !analyzeMutation.isPending && !analyzeMutation.isSuccess) {
      analyzeMutation.mutate({});
      setHasRun(true);
    }
  }, [hasRun, analyzeMutation]);

  if (analyzeMutation.isPending) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center animate-pulse">
        <Fingerprint className="h-24 w-24 text-primary opacity-50 mb-6" />
        <h2 className="text-3xl font-display font-bold text-white mb-2">Calculating Golden Signature</h2>
        <p className="text-muted-foreground max-w-md">
          Neural network is correlating historical telemetry to find the absolute optimal operational parameters.
        </p>
      </div>
    );
  }

  const result = analyzeMutation.data;

  if (analyzeMutation.isError || !result || !result.goldenSignature) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center max-w-md mx-auto">
        <Fingerprint className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Signature Unavailable</h2>
        <p className="text-muted-foreground mb-6">
          Unable to generate a golden signature. Ensure you have uploaded batch data first.
        </p>
        <Button asChild>
          <Link href="/upload">Upload Data</Link>
        </Button>
      </div>
    );
  }

  const { goldenSignature: gs, optimizationMetrics: metrics } = result;

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex items-start justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-sm font-medium mb-4">
            <SparkleIcon />
            Optimal Parameters Found
          </div>
          <h1 className="text-3xl font-display font-bold mb-2">Golden Signature</h1>
          <p className="text-muted-foreground">
            The ideal operational configuration for maximum yield with minimum footprint, based on Batch #{gs.batchId}.
          </p>
        </div>
      </div>

      {/* Hero Metric */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-primary/30 p-1">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background z-0" />
        <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          
          <div className="flex-1 space-y-6">
            <h2 className="text-2xl font-display font-semibold text-white/90">System Setpoints</h2>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <span className="text-muted-foreground flex items-center gap-1.5"><Thermometer className="h-4 w-4" /> Target Temp</span>
                <p className="text-4xl font-bold text-white glow-text">{gs.temperature.toFixed(1)}<span className="text-xl text-white/50 ml-1">°C</span></p>
              </div>
              <div className="space-y-1">
                <span className="text-muted-foreground flex items-center gap-1.5"><Gauge className="h-4 w-4" /> Target Speed</span>
                <p className="text-4xl font-bold text-white glow-text">{gs.machineSpeed.toFixed(1)}<span className="text-xl text-white/50 ml-1">rpm</span></p>
              </div>
            </div>
          </div>
          
          <div className="w-full md:w-px md:h-32 bg-white/10" />
          
          <div className="flex-1 space-y-6">
            <h2 className="text-2xl font-display font-semibold text-white/90">Expected Outcomes</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1 text-center bg-black/20 rounded-xl p-3 border border-white/5">
                <Zap className="h-5 w-5 text-amber-500 mx-auto mb-2" />
                <p className="text-xl font-bold text-amber-500">{gs.energy.toFixed(1)}</p>
                <span className="text-xs text-muted-foreground">kWh</span>
              </div>
              <div className="space-y-1 text-center bg-black/20 rounded-xl p-3 border border-white/5">
                <Factory className="h-5 w-5 text-green-500 mx-auto mb-2" />
                <p className="text-xl font-bold text-green-500">{gs.carbon.toFixed(1)}</p>
                <span className="text-xs text-muted-foreground">kg CO2</span>
              </div>
              <div className="space-y-1 text-center bg-black/20 rounded-xl p-3 border border-white/5">
                <Target className="h-5 w-5 text-blue-400 mx-auto mb-2" />
                <p className="text-xl font-bold text-blue-400">{gs.yieldRate.toFixed(1)}</p>
                <span className="text-xs text-muted-foreground">% Yield</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Metrics Impact */}
      {metrics && (
        <>
          <h3 className="text-xl font-display font-semibold mt-12 mb-4">Projected Optimization Impact</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="glass-panel hover-elevate">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                  Energy Reduction
                  <TrendingDown className="h-4 w-4 text-green-500" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-green-500 mb-1">-{metrics.energyReduction.toFixed(1)}%</div>
                <p className="text-sm text-muted-foreground">Compared to baseline average</p>
              </CardContent>
            </Card>

            <Card className="glass-panel hover-elevate delay-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                  Carbon Reduction
                  <TrendingDown className="h-4 w-4 text-green-500" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-green-500 mb-1">-{metrics.carbonReduction.toFixed(1)}%</div>
                <p className="text-sm text-muted-foreground">Emissions cut per batch</p>
              </CardContent>
            </Card>

            <Card className="glass-panel hover-elevate delay-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                  Yield Improvement
                  <TrendingUp className="h-4 w-4 text-blue-400" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-blue-400 mb-1">+{metrics.yieldImprovement.toFixed(1)}%</div>
                <p className="text-sm text-muted-foreground">Increase in usable product</p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
      
      <div className="pt-6 flex justify-end">
         <Button asChild size="lg" className="shadow-lg shadow-primary/20">
           <Link href="/recommendations">
              View Detailed Recommendations <ArrowRight className="ml-2 h-5 w-5" />
           </Link>
         </Button>
      </div>
    </div>
  );
}

function SparkleIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}
