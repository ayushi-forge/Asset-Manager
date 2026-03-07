import { pgTable, serial, integer, doublePrecision, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// --- Tables ---

export const batches = pgTable("batches", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id").notNull(), // From user's CSV
  energy: doublePrecision("energy").notNull(),
  carbon: doublePrecision("carbon").notNull(),
  yieldRate: doublePrecision("yield_rate").notNull(),
  temperature: doublePrecision("temperature").notNull(),
  machineSpeed: doublePrecision("machine_speed").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const optimizationResults = pgTable("optimization_results", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id").notNull(),
  energyReduction: doublePrecision("energy_reduction").notNull(),
  carbonReduction: doublePrecision("carbon_reduction").notNull(),
  yieldImprovement: doublePrecision("yield_improvement").notNull(),
  recommendedTemperature: doublePrecision("recommended_temperature").notNull(),
  recommendedMachineSpeed: doublePrecision("recommended_machine_speed").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// --- Base Schemas ---

export const insertBatchSchema = createInsertSchema(batches).omit({ id: true, timestamp: true });
export const insertOptimizationResultSchema = createInsertSchema(optimizationResults).omit({ id: true, createdAt: true });

// --- Explicit API Contract Types ---

export type Batch = typeof batches.$inferSelect;
export type InsertBatch = z.infer<typeof insertBatchSchema>;

export type OptimizationResult = typeof optimizationResults.$inferSelect;
export type InsertOptimizationResult = z.infer<typeof insertOptimizationResultSchema>;

// Request Types
export type UploadBatchData = {
  batch_id: number;
  energy: number;
  carbon: number;
  yield_rate: number;
  temperature: number;
  machine_speed: number;
};
export type UploadBatchRequest = UploadBatchData[];

export type AnalyzeBatchRequest = {
  batchId?: number; // Optional: If provided, analyze a specific batch. If not, analyze all/latest.
};

// Response Types
export type UploadBatchResponse = {
  message: string;
  count: number;
};

export type BatchesListResponse = Batch[];

export type BatchSummary = {
  totalBatches: number;
  avgEnergy: number;
  avgCarbon: number;
  avgYield: number;
};

export type GoldenSignature = {
  batchId: number;
  energy: number;
  carbon: number;
  yieldRate: number;
  temperature: number;
  machineSpeed: number;
};

export type OptimizationStats = {
  energyReduction: number;
  carbonReduction: number;
  yieldImprovement: number;
  recommendedTemperature: number;
  recommendedMachineSpeed: number;
};

export type AnalysisResponse = {
  summary: BatchSummary;
  goldenSignature: GoldenSignature | null;
  optimizationMetrics: OptimizationStats | null; // Overall or specific if batchId provided
};

export type RecommendationsResponse = OptimizationResult[];
