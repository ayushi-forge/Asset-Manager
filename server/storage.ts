import { db } from "./db";
import {
  batches,
  optimizationResults,
  type Batch,
  type InsertBatch,
  type OptimizationResult,
  type InsertOptimizationResult
} from "@shared/schema";
import { desc, eq } from "drizzle-orm";

export interface IStorage {
  getBatches(): Promise<Batch[]>;
  getBatchByBatchId(batchId: number): Promise<Batch | undefined>;
  createBatch(batch: InsertBatch): Promise<Batch>;
  clearBatches(): Promise<void>;
  
  getOptimizationResults(): Promise<OptimizationResult[]>;
  getOptimizationResultForBatch(batchId: number): Promise<OptimizationResult | undefined>;
  createOptimizationResult(result: InsertOptimizationResult): Promise<OptimizationResult>;
  clearOptimizationResults(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getBatches(): Promise<Batch[]> {
    return await db.select().from(batches).orderBy(desc(batches.timestamp));
  }

  async getBatchByBatchId(batchId: number): Promise<Batch | undefined> {
    const [batch] = await db.select().from(batches).where(eq(batches.batchId, batchId));
    return batch;
  }

  async createBatch(insertBatch: InsertBatch): Promise<Batch> {
    const [batch] = await db.insert(batches).values(insertBatch).returning();
    return batch;
  }

  async clearBatches(): Promise<void> {
    await db.delete(batches);
  }

  async getOptimizationResults(): Promise<OptimizationResult[]> {
    return await db.select().from(optimizationResults).orderBy(desc(optimizationResults.createdAt));
  }

  async getOptimizationResultForBatch(batchId: number): Promise<OptimizationResult | undefined> {
    const [result] = await db.select().from(optimizationResults).where(eq(optimizationResults.batchId, batchId));
    return result;
  }

  async createOptimizationResult(insertResult: InsertOptimizationResult): Promise<OptimizationResult> {
    const [result] = await db.insert(optimizationResults).values(insertResult).returning();
    return result;
  }

  async clearOptimizationResults(): Promise<void> {
    await db.delete(optimizationResults);
  }
}

export const storage = new DatabaseStorage();
