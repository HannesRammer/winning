export interface Participant {
  id: string;
  name: string;
  email?: string;
  paypalEmail?: string;
  cryptoAddress?: string;
  ticketCount: number;
}

export interface Winner {
  participant: Participant;
  prizeAmount: number;
  payoutMethod: 'paypal' | 'crypto';
}

export interface LotteryConfig {
  totalPoolAmount: number;
  payoutPercentage: number; // Percentage of pool to distribute (e.g., 95%)
  minPrizeAmount?: number; // Minimum prize to ensure fairness
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}
