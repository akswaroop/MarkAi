
export const calculateStats = (data: any[], valueCol: string) => {
  const values = data.map(row => parseFloat(row[valueCol])).filter(v => !isNaN(v));
  const n = values.length;
  if (n === 0) return { mean: 0, stdDev: 0 };

  const mean = values.reduce((a, b) => a + b, 0) / n;
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n;
  const stdDev = Math.sqrt(variance);

  return { mean, stdDev };
};

export const getReconError = (value: number, mean: number, stdDev: number) => {
  if (stdDev === 0) return 0;
  return Math.abs(value - mean) / stdDev;
};
