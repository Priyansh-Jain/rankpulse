interface DataPoint {
  date: string;
  position: number;
}

interface ForecastPoint {
  date: string;
  predicted: number;
  lower: number;
  upper: number;
}

function linearRegression(data: DataPoint[]): { slope: number; intercept: number; r2: number } {
  const n = data.length;
  if (n < 2) return { slope: 0, intercept: data[0]?.position ?? 0, r2: 0 };

  const xs = data.map((_, i) => i);
  const ys = data.map(d => d.position);

  const sumX = xs.reduce((a, b) => a + b, 0);
  const sumY = ys.reduce((a, b) => a + b, 0);
  const sumXY = xs.reduce((sum, x, i) => sum + x * ys[i], 0);
  const sumXX = xs.reduce((sum, x) => sum + x * x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const meanY = sumY / n;
  const ssTotal = ys.reduce((sum, y) => sum + (y - meanY) ** 2, 0);
  const ssResidual = ys.reduce((sum, y, i) => sum + (y - (intercept + slope * xs[i])) ** 2, 0);
  const r2 = ssTotal > 0 ? 1 - ssResidual / ssTotal : 0;

  return { slope, intercept, r2 };
}

function calculateStdError(data: DataPoint[], slope: number, intercept: number): number {
  if (data.length < 3) return 5;
  const residuals = data.map((d, i) => d.position - (intercept + slope * i));
  const variance = residuals.reduce((sum, r) => sum + r * r, 0) / (data.length - 2);
  return Math.sqrt(variance);
}

export function generateForecast(
  historicalData: DataPoint[],
  daysAhead: number = 30
): ForecastPoint[] {
  if (historicalData.length < 7) return [];

  const { slope, intercept } = linearRegression(historicalData);
  const stdError = calculateStdError(historicalData, slope, intercept);

  const n = historicalData.length;
  const forecasts: ForecastPoint[] = [];

  for (let i = 1; i <= daysAhead; i++) {
    const futureIndex = n + i;
    const predicted = intercept + slope * futureIndex;

    // Wider confidence interval the further out we forecast
    const confidenceMultiplier = 1.96 * Math.sqrt(1 + 1 / n + ((futureIndex - n / 2) ** 2) / (n * n));
    const margin = stdError * confidenceMultiplier;

    const futureDate = new Date(Date.now() + i * 24 * 60 * 60 * 1000);
    const dateStr = futureDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    forecasts.push({
      date: dateStr,
      predicted: Math.max(1, Math.round(predicted * 10) / 10),
      lower: Math.max(1, Math.round((predicted - margin) * 10) / 10),
      upper: Math.max(1, Math.round((predicted + margin) * 10) / 10),
    });
  }

  return forecasts;
}

export function getTrendDirection(data: DataPoint[]): 'improving' | 'declining' | 'stable' {
  if (data.length < 7) return 'stable';
  const { slope } = linearRegression(data);
  if (slope < -0.1) return 'improving'; // Lower position = better rank
  if (slope > 0.1) return 'declining';
  return 'stable';
}

export function getConfidenceLevel(data: DataPoint[]): 'high' | 'medium' | 'low' {
  if (data.length < 7) return 'low';
  const { r2 } = linearRegression(data);
  if (r2 > 0.7) return 'high';
  if (r2 > 0.4) return 'medium';
  return 'low';
}
