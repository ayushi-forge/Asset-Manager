import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// --- Types Based on Schema ---
export type BatchData = {
  id: number;
  batchId: number;
  energy: number;
  carbon: number;
  yieldRate: number;
  temperature: number;
  machineSpeed: number;
  timestamp: string;
};

export type UploadBatchData = {
  batch_id: number;
  energy: number;
  carbon: number;
  yield_rate: number;
  temperature: number;
  machine_speed: number;
};

export type OptimizationResult = {
  id: number;
  batchId: number;
  energyReduction: number;
  carbonReduction: number;
  yieldImprovement: number;
  recommendedTemperature: number;
  recommendedMachineSpeed: number;
  createdAt: string;
};

export type AnalysisResponse = {
  summary: {
    totalBatches: number;
    avgEnergy: number;
    avgCarbon: number;
    avgYield: number;
  };
  goldenSignature: {
    batchId: number;
    energy: number;
    carbon: number;
    yieldRate: number;
    temperature: number;
    machineSpeed: number;
  } | null;
  optimizationMetrics: {
    energyReduction: number;
    carbonReduction: number;
    yieldImprovement: number;
    recommendedTemperature: number;
    recommendedMachineSpeed: number;
  } | null;
};

// --- Hooks ---

export function useBatches() {
  return useQuery({
    queryKey: [api.batches.list.path],
    queryFn: async () => {
      const res = await fetch(api.batches.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch batches");
      return (await res.json()) as BatchData[];
    },
  });
}

export function useUploadBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: UploadBatchData[]) => {
      const res = await fetch(api.batches.upload.path, {
        method: api.batches.upload.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to upload batch data");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.batches.list.path] });
    },
  });
}

export function useAnalyzeBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params?: { batchId?: number }) => {
      const res = await fetch(api.analysis.run.path, {
        method: api.analysis.run.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params || {}),
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Analysis failed");
      }
      return (await res.json()) as AnalysisResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.analysis.recommendations.path] });
    },
  });
}

export function useRecommendations() {
  return useQuery({
    queryKey: [api.analysis.recommendations.path],
    queryFn: async () => {
      const res = await fetch(api.analysis.recommendations.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch recommendations");
      return (await res.json()) as OptimizationResult[];
    },
  });
}
