
export interface BankRecord {
  id: string;
  date: string;
  time: string;
  amount: number;
  journalId: string;
  sender: string;
  receiver: string;
  status: 'valid' | 'flagged' | 'duplicate';
  flagReason?: string;
  scannedAt: string;
  imagePreview?: string;
}

export interface ExtractionResult {
  date: string;
  time: string;
  amount: number;
  journalId: string;
  sender: string;
  receiver: string;
}

export enum ViewMode {
  SCANNER = 'SCANNER',
  DASHBOARD = 'DASHBOARD'
}
