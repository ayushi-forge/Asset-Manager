import { useState } from "react";
import { useBatches, useAnalyzeBatch } from "@/hooks/use-smartbatch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { BrainCircuit, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";

export default function AnalysisPage() {
  const { data: batches, isLoading } = useBatches();
  const analyzeMutation = useAnalyzeBatch();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleAnalyzeAll = () => {
    analyzeMutation.mutate({}, {
      onSuccess: () => {
        toast({
          title: "Analysis Complete",
          description: "Golden Signature and recommendations generated successfully.",
        });
        setLocation("/golden-signature");
      },
      onError: (err) => {
        toast({ title: "Analysis Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleAnalyzeSingle = (batchId: number) => {
    analyzeMutation.mutate({ batchId }, {
      onSuccess: () => {
        toast({ title: `Analysis Complete for Batch #${batchId}` });
        setLocation("/golden-signature");
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-20 w-[300px] bg-card/50" />
        <Skeleton className="h-[600px] w-full rounded-2xl bg-card/50" />
      </div>
    );
  }

  if (!batches || batches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center max-w-md mx-auto space-y-4">
        <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
          <AlertCircle className="h-10 w-10 text-primary" />
        </div>
        <h2 className="text-2xl font-display font-bold">No Data Available</h2>
        <p className="text-muted-foreground">
          You need to upload batch data before you can run an analysis.
        </p>
        <Button onClick={() => setLocation("/upload")} className="mt-4">Go to Data Upload</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">Batch Analysis</h1>
          <p className="text-muted-foreground">Review raw telemetry and trigger neural optimization.</p>
        </div>
        
        <Button 
          size="lg" 
          onClick={handleAnalyzeAll} 
          disabled={analyzeMutation.isPending}
          className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white font-medium shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
        >
          {analyzeMutation.isPending ? (
            <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing AI Engine...</>
          ) : (
            <><BrainCircuit className="mr-2 h-5 w-5" /> Run Global Optimization</>
          )}
        </Button>
      </div>

      <Card className="glass-panel border-white/10 overflow-hidden">
        <CardHeader className="bg-card/50 border-b border-white/5 pb-4">
          <CardTitle>Raw Telemetry Data</CardTitle>
          <CardDescription>All processed batches ready for analysis.</CardDescription>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent text-xs uppercase tracking-wider text-muted-foreground">
                <TableHead className="font-medium text-white">Batch ID</TableHead>
                <TableHead className="text-right">Timestamp</TableHead>
                <TableHead className="text-right">Energy (kWh)</TableHead>
                <TableHead className="text-right">Carbon (kg)</TableHead>
                <TableHead className="text-right">Yield (%)</TableHead>
                <TableHead className="text-right">Temp (°C)</TableHead>
                <TableHead className="text-right">Speed (rpm)</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {batches.map((batch) => (
                <TableRow key={batch.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                  <TableCell className="font-medium text-white">#{batch.batchId}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{new Date(batch.timestamp).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">{batch.energy.toFixed(1)}</TableCell>
                  <TableCell className="text-right">{batch.carbon.toFixed(1)}</TableCell>
                  <TableCell className="text-right font-medium text-blue-400">{batch.yieldRate.toFixed(1)}%</TableCell>
                  <TableCell className="text-right">{batch.temperature.toFixed(1)}</TableCell>
                  <TableCell className="text-right">{batch.machineSpeed.toFixed(1)}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleAnalyzeSingle(batch.batchId)}
                      disabled={analyzeMutation.isPending}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-primary hover:text-primary hover:bg-primary/10 h-8"
                    >
                      <Sparkles className="h-4 w-4 mr-1" />
                      Analyze
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
