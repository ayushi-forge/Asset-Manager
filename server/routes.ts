import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

// Helper function to mock ML Analysis since we are using Node.js instead of Python
// A real ML model would be integrated here via python-shell, a microservice, or trained directly in JS.
function analyzeBatches(allBatches: any[]) {
  if (allBatches.length === 0) return null;

  let totalEnergy = 0;
  let totalCarbon = 0;
  let totalYield = 0;

  let goldenBatch = allBatches[0];
  let bestScore = -Infinity;

  allBatches.forEach(b => {
    totalEnergy += b.energy;
    totalCarbon += b.carbon;
    totalYield += b.yieldRate;

    // A simple heuristic for "best": Maximize Yield, minimize energy & carbon
    const score = (b.yieldRate * 10) - (b.energy * 2) - (b.carbon * 2);
    if (score > bestScore) {
      bestScore = score;
      goldenBatch = b;
    }
  });

  const avgEnergy = totalEnergy / allBatches.length;
  const avgCarbon = totalCarbon / allBatches.length;
  const avgYield = totalYield / allBatches.length;

  const summary = {
    totalBatches: allBatches.length,
    avgEnergy,
    avgCarbon,
    avgYield
  };

  const optimizationMetrics = {
    energyReduction: Math.max(0, avgEnergy - goldenBatch.energy),
    carbonReduction: Math.max(0, avgCarbon - goldenBatch.carbon),
    yieldImprovement: Math.max(0, goldenBatch.yieldRate - avgYield),
    recommendedTemperature: goldenBatch.temperature,
    recommendedMachineSpeed: goldenBatch.machineSpeed
  };

  return {
    summary,
    goldenSignature: goldenBatch,
    optimizationMetrics
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.batches.list.path, async (req, res) => {
    try {
      const batchesData = await storage.getBatches();
      res.json(batchesData);
    } catch (e) {
      res.status(500).json({ message: "Failed to fetch batches" });
    }
  });

  app.post(api.batches.upload.path, async (req, res) => {
    try {
      const input = api.batches.upload.input.parse(req.body);
      
      let count = 0;
      for (const b of input) {
        await storage.createBatch({
          batchId: b.batch_id,
          energy: b.energy,
          carbon: b.carbon,
          yieldRate: b.yield_rate,
          temperature: b.temperature,
          machineSpeed: b.machine_speed
        });
        count++;
      }
      
      res.status(201).json({ message: "Batches uploaded successfully", count });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error(err);
      res.status(500).json({ message: "Internal server error during upload" });
    }
  });

  app.post(api.analysis.run.path, async (req, res) => {
    try {
      let batchIdToAnalyze;
      if (req.body && Object.keys(req.body).length > 0) {
        const input = api.analysis.run.input?.parse(req.body);
        batchIdToAnalyze = input?.batchId;
      }

      const allBatches = await storage.getBatches();
      if (allBatches.length === 0) {
        return res.json({
          summary: { totalBatches: 0, avgEnergy: 0, avgCarbon: 0, avgYield: 0 },
          goldenSignature: null,
          optimizationMetrics: null
        });
      }

      const analysisResult = analyzeBatches(allBatches);
      
      if (analysisResult) {
        // Save the optimization result
        await storage.createOptimizationResult({
          batchId: analysisResult.goldenSignature.batchId,
          energyReduction: analysisResult.optimizationMetrics.energyReduction,
          carbonReduction: analysisResult.optimizationMetrics.carbonReduction,
          yieldImprovement: analysisResult.optimizationMetrics.yieldImprovement,
          recommendedTemperature: analysisResult.optimizationMetrics.recommendedTemperature,
          recommendedMachineSpeed: analysisResult.optimizationMetrics.recommendedMachineSpeed
        });
      }

      res.status(200).json(analysisResult);

    } catch (err) {
      console.error("Analysis Error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message
        });
      }
      res.status(500).json({ message: "Failed to run analysis" });
    }
  });

  app.get(api.analysis.recommendations.path, async (req, res) => {
    try {
      const recommendations = await storage.getOptimizationResults();
      res.json(recommendations);
    } catch (e) {
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  return httpServer;
}

// Simple seed script to populate data if empty
export async function seedDatabase() {
  const existingBatches = await storage.getBatches();
  if (existingBatches.length === 0) {
    console.log("Seeding initial batch data...");
    const sampleData = [
      { batch_id: 101, energy: 450, carbon: 120, yield_rate: 92.5, temperature: 180, machine_speed: 1.2 },
      { batch_id: 102, energy: 480, carbon: 135, yield_rate: 89.0, temperature: 185, machine_speed: 1.5 },
      { batch_id: 103, energy: 420, carbon: 110, yield_rate: 95.2, temperature: 178, machine_speed: 1.1 }, // Golden candidate
      { batch_id: 104, energy: 500, carbon: 145, yield_rate: 88.5, temperature: 190, machine_speed: 1.6 },
      { batch_id: 105, energy: 460, carbon: 125, yield_rate: 91.0, temperature: 182, machine_speed: 1.3 },
    ];

    for (const b of sampleData) {
      await storage.createBatch({
        batchId: b.batch_id,
        energy: b.energy,
        carbon: b.carbon,
        yieldRate: b.yield_rate,
        temperature: b.temperature,
        machineSpeed: b.machine_speed
      });
    }
    console.log("Seed data inserted.");
  }
}
