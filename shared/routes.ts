import { z } from 'zod';
import { insertBatchSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  batches: {
    list: {
      method: 'GET' as const,
      path: '/api/batches' as const,
      responses: {
        200: z.array(z.any()), // Use any to bypass strict zod typing of dates from DB
      },
    },
    upload: {
      method: 'POST' as const,
      path: '/api/upload_batch' as const,
      // Expecting an array of batch data or a file upload.
      // We will handle multipart/form-data on the server, so we don't strictly type the body here.
      // But we can document the expected shape if it was JSON.
      input: z.array(z.object({
        batch_id: z.coerce.number(),
        energy: z.coerce.number(),
        carbon: z.coerce.number(),
        yield_rate: z.coerce.number(),
        temperature: z.coerce.number(),
        machine_speed: z.coerce.number(),
      })),
      responses: {
        201: z.object({
          message: z.string(),
          count: z.number(),
        }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
  },
  analysis: {
    run: {
      method: 'POST' as const,
      path: '/api/analyze_batch' as const,
      input: z.object({
        batchId: z.number().optional(),
      }).optional(),
      responses: {
        200: z.object({
          summary: z.object({
            totalBatches: z.number(),
            avgEnergy: z.number(),
            avgCarbon: z.number(),
            avgYield: z.number(),
          }),
          goldenSignature: z.object({
            batchId: z.number(),
            energy: z.number(),
            carbon: z.number(),
            yieldRate: z.number(),
            temperature: z.number(),
            machineSpeed: z.number(),
          }).nullable(),
          optimizationMetrics: z.object({
            energyReduction: z.number(),
            carbonReduction: z.number(),
            yieldImprovement: z.number(),
            recommendedTemperature: z.number(),
            recommendedMachineSpeed: z.number(),
          }).nullable()
        }),
        500: errorSchemas.internal,
      },
    },
    recommendations: {
      method: 'GET' as const,
      path: '/api/recommendations' as const,
      responses: {
        200: z.array(z.any()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
