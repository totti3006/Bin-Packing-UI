import type { ContainerResult } from "../components/ResultTables";

export function transformBinsToResults(
  bins: number[][],
  binCapacity: number
): ContainerResult[] {
  return bins.map((bin, idx) => {
    const sum = bin.reduce((a, b) => a + b, 0);
    const remaining = binCapacity - sum;
    const usage = (sum / binCapacity) * 100;
    return {
      container: idx + 1,
      elements: bin,
      remaining,
      usage: parseFloat(usage.toFixed(2))
    };
  });
}
