import { Participant, Winner, LotteryConfig } from './types';

/**
 * Lottery class that implements a fair distribution algorithm
 * to maximize payouts to as many participants as possible
 */
export class Lottery {
  private participants: Participant[] = [];
  private config: LotteryConfig;

  constructor(config: LotteryConfig) {
    this.config = config;
  }

  /**
   * Add a participant to the lottery
   */
  addParticipant(participant: Participant): void {
    this.participants.push(participant);
  }

  /**
   * Add multiple participants at once
   */
  addParticipants(participants: Participant[]): void {
    this.participants.push(...participants);
  }

  /**
   * Get total number of tickets across all participants
   */
  private getTotalTickets(): number {
    return this.participants.reduce((sum, p) => sum + p.ticketCount, 0);
  }

  /**
   * Select winners using a weighted random selection based on ticket count
   * Aims to maximize number of winners while ensuring minimum prize amounts
   */
  selectWinners(): Winner[] {
    if (this.participants.length === 0) {
      return [];
    }

    const totalPayout = this.config.totalPoolAmount * (this.config.payoutPercentage / 100);
    const minPrize = this.config.minPrizeAmount || totalPayout / this.participants.length;
    
    // Calculate maximum number of winners we can support with minimum prize
    const maxWinners = Math.floor(totalPayout / minPrize);
    const actualWinners = Math.min(maxWinners, this.participants.length);

    // Create a pool of tickets for weighted selection
    const ticketPool: number[] = [];
    this.participants.forEach((participant, index) => {
      for (let i = 0; i < participant.ticketCount; i++) {
        ticketPool.push(index);
      }
    });

    const winners: Winner[] = [];
    const selectedIndices = new Set<number>();

    // Select winners randomly, weighted by ticket count
    for (let i = 0; i < actualWinners && ticketPool.length > 0; i++) {
      let attempts = 0;
      let participantIndex: number;
      
      // Keep trying until we find a participant who hasn't won yet
      do {
        const randomTicketIndex = Math.floor(Math.random() * ticketPool.length);
        participantIndex = ticketPool[randomTicketIndex];
        attempts++;
      } while (selectedIndices.has(participantIndex) && attempts < 100);

      if (selectedIndices.has(participantIndex)) {
        break; // Couldn't find a new winner
      }

      selectedIndices.add(participantIndex);
      const participant = this.participants[participantIndex];

      // Determine payout method
      const payoutMethod = this.determinePayoutMethod(participant);

      winners.push({
        participant,
        prizeAmount: 0, // Will be calculated in distribution
        payoutMethod
      });
    }

    // Distribute the prize pool among winners
    this.distributePrizes(winners, totalPayout);

    return winners;
  }

  /**
   * Distribute prizes to maximize fairness while respecting ticket weights
   */
  private distributePrizes(winners: Winner[], totalPayout: number): void {
    if (winners.length === 0) return;

    // Calculate total weight (ticket count) of all winners
    const totalWeight = winners.reduce((sum, w) => sum + w.participant.ticketCount, 0);

    // Distribute based on ticket weight with a minimum prize guarantee
    const minPrize = this.config.minPrizeAmount || totalPayout / winners.length;
    let remainingPayout = totalPayout;

    // First pass: ensure everyone gets at least minimum
    winners.forEach(winner => {
      winner.prizeAmount = minPrize;
      remainingPayout -= minPrize;
    });

    // Second pass: distribute remaining amount by weight
    if (remainingPayout > 0) {
      winners.forEach(winner => {
        const weightedAmount = (winner.participant.ticketCount / totalWeight) * remainingPayout;
        winner.prizeAmount += weightedAmount;
      });
    }

    // Round to 2 decimal places
    winners.forEach(winner => {
      winner.prizeAmount = Math.round(winner.prizeAmount * 100) / 100;
    });
  }

  /**
   * Determine the best payout method for a participant
   */
  private determinePayoutMethod(participant: Participant): 'paypal' | 'crypto' {
    if (participant.cryptoAddress && participant.cryptoAddress.length > 0) {
      return 'crypto';
    }
    if (participant.paypalEmail && participant.paypalEmail.length > 0) {
      return 'paypal';
    }
    // Default to email or paypal
    return 'paypal';
  }

  /**
   * Get lottery statistics
   */
  getStats() {
    const totalTickets = this.getTotalTickets();
    const totalPayout = this.config.totalPoolAmount * (this.config.payoutPercentage / 100);

    return {
      totalParticipants: this.participants.length,
      totalTickets,
      totalPoolAmount: this.config.totalPoolAmount,
      totalPayout,
      payoutPercentage: this.config.payoutPercentage
    };
  }

  /**
   * Clear all participants (for new lottery round)
   */
  reset(): void {
    this.participants = [];
  }
}
