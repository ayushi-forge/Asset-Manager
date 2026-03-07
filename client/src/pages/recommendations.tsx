import { useRecommendations } from "@/hooks/use-smartbatch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, ArrowRight, Settings2, TrendingDown, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function RecommendationsPage() {
  const { data: recs, isLoading, isError } = useRecommendations();

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-48 w-full rounded-2xl bg-card/50" />
        ))}
      </div>
    );
  }

  if (isError || !recs || recs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <AlertCircle className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">No Recommendations Yet</h2>
        <p className="text-muted-foreground max-w-md">
          Run an AI analysis on your batch data to generate intelligent operational recommendations.
        </p>
      </div>
    );
  }

  // Sort so most recent is first
  const sortedRecs = [...recs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-display font-bold mb-2">Actionable Insights</h1>
        <p className="text-muted-foreground">Historical AI parameter recommendations and impact logs.</p>
      </div>

      <div className="space-y-6">
        {sortedRecs.map((rec, i) => (
          <Card key={rec.id} className={`glass-panel overflow-hidden transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 ${i === 0 ? 'border-primary/40 shadow-md shadow-primary/20 ring-1 ring-primary/10' : 'border-white/10'}`}>
            <CardHeader className="pb-3 flex flex-row items-start justify-between bg-white/5 border-b border-white/5">
              <div>
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                    <Settings2 className="h-5 w-5" />
                  </div>
                  System Adjustment Recommendation
                  {i === 0 && <Badge variant="default" className="bg-primary/80 ml-2">Latest</Badge>}
                </CardTitle>
                <CardDescription className="mt-1 ml-11">Generated {new Date(rec.createdAt).toLocaleString()}</CardDescription>
              </div>
              <div className="text-right">
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Reference</span>
                <p className="text-sm font-bold text-white">Batch #{rec.batchId}</p>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Adjustments */}
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Required Setpoints</h4>
                  
                  <div className="flex items-center justify-between p-3 rounded-xl bg-card border border-white/5">
                    <span className="text-white/80">Temperature</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xl font-bold text-white">{rec.recommendedTemperature.toFixed(1)}°C</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 rounded-xl bg-card border border-white/5">
                    <span className="text-white/80">Machine Speed</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xl font-bold text-white">{rec.recommendedMachineSpeed.toFixed(1)} rpm</span>
                    </div>
                  </div>
                </div>

                {/* Impacts */}
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Projected Net Impact</h4>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-center space-y-1">
                      <TrendingDown className="h-4 w-4 text-green-500 mx-auto" />
                      <div className="text-lg font-bold text-green-500">{rec.energyReduction.toFixed(1)}%</div>
                      <div className="text-[10px] text-muted-foreground uppercase">Energy</div>
                    </div>
                    
                    <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-center space-y-1">
                      <TrendingDown className="h-4 w-4 text-green-500 mx-auto" />
                      <div className="text-lg font-bold text-green-500">{rec.carbonReduction.toFixed(1)}%</div>
                      <div className="text-[10px] text-muted-foreground uppercase">Carbon</div>
                    </div>
                    
                    <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-center space-y-1">
                      <TrendingUp className="h-4 w-4 text-blue-400 mx-auto" />
                      <div className="text-lg font-bold text-blue-400">{rec.yieldImprovement.toFixed(1)}%</div>
                      <div className="text-[10px] text-muted-foreground uppercase">Yield</div>
                    </div>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
