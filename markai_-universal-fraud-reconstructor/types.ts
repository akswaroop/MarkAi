
export interface TransactionRow {
  [key: string]: any;
}

export interface ProcessedEntry extends TransactionRow {
  reconError: number;
  status: 'safe' | 'warning' | 'critical';
  timestamp: string;
}

export interface EngineConfig {
  idCol: string;
  valueCol: string;
  threshold: number;
  speed: number;
}

export interface Stats {
  scanned: number;
  anomalies: number;
  avgError: number;
  lastAnomalyId: string | null;
}
