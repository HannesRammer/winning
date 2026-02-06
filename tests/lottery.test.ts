import { Lottery } from '../src/lottery';
import { Participant } from '../src/types';

describe('Lottery', () => {
  describe('Basic Functionality', () => {
    it('should create a lottery with correct configuration', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95,
        minPrizeAmount: 10
      });

      const stats = lottery.getStats();
      expect(stats.totalPoolAmount).toBe(1000);
      expect(stats.totalPayout).toBe(950);
      expect(stats.payoutPercentage).toBe(95);
    });

    it('should add participants correctly', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95
      });

      const participant: Participant = {
        id: '1',
        name: 'Test User',
        paypalEmail: 'test@example.com',
        ticketCount: 5
      };

      lottery.addParticipant(participant);

      const stats = lottery.getStats();
      expect(stats.totalParticipants).toBe(1);
      expect(stats.totalTickets).toBe(5);
    });

    it('should add multiple participants at once', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95
      });

      const participants: Participant[] = [
        { id: '1', name: 'User 1', paypalEmail: 'user1@example.com', ticketCount: 3 },
        { id: '2', name: 'User 2', paypalEmail: 'user2@example.com', ticketCount: 5 },
        { id: '3', name: 'User 3', paypalEmail: 'user3@example.com', ticketCount: 2 }
      ];

      lottery.addParticipants(participants);

      const stats = lottery.getStats();
      expect(stats.totalParticipants).toBe(3);
      expect(stats.totalTickets).toBe(10);
    });
  });

  describe('Winner Selection', () => {
    it('should return empty array when no participants', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95
      });

      const winners = lottery.selectWinners();
      expect(winners).toEqual([]);
    });

    it('should select winners from participants', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95,
        minPrizeAmount: 10
      });

      const participants: Participant[] = [
        { id: '1', name: 'Alice', paypalEmail: 'alice@example.com', ticketCount: 5 },
        { id: '2', name: 'Bob', cryptoAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1', ticketCount: 3 },
        { id: '3', name: 'Charlie', paypalEmail: 'charlie@example.com', ticketCount: 2 }
      ];

      lottery.addParticipants(participants);
      const winners = lottery.selectWinners();

      expect(winners.length).toBeGreaterThan(0);
      expect(winners.length).toBeLessThanOrEqual(participants.length);
    });

    it('should assign prize amounts that sum to total payout', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95,
        minPrizeAmount: 10
      });

      const participants: Participant[] = [
        { id: '1', name: 'Alice', paypalEmail: 'alice@example.com', ticketCount: 5 },
        { id: '2', name: 'Bob', cryptoAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1', ticketCount: 3 }
      ];

      lottery.addParticipants(participants);
      const winners = lottery.selectWinners();

      const totalPrizes = winners.reduce((sum, w) => sum + w.prizeAmount, 0);
      expect(Math.abs(totalPrizes - 950)).toBeLessThan(0.1); // Allow small rounding difference
    });

    it('should respect minimum prize amount', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95,
        minPrizeAmount: 50
      });

      const participants: Participant[] = [
        { id: '1', name: 'Alice', paypalEmail: 'alice@example.com', ticketCount: 5 },
        { id: '2', name: 'Bob', paypalEmail: 'bob@example.com', ticketCount: 3 }
      ];

      lottery.addParticipants(participants);
      const winners = lottery.selectWinners();

      winners.forEach(winner => {
        expect(winner.prizeAmount).toBeGreaterThanOrEqual(50);
      });
    });

    it('should determine payout method based on participant info', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95
      });

      const participants: Participant[] = [
        { id: '1', name: 'Alice', paypalEmail: 'alice@example.com', ticketCount: 5 },
        { id: '2', name: 'Bob', cryptoAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1', ticketCount: 5 }
      ];

      lottery.addParticipants(participants);
      const winners = lottery.selectWinners();

      winners.forEach(winner => {
        if (winner.participant.id === '1') {
          expect(winner.payoutMethod).toBe('paypal');
        } else if (winner.participant.id === '2') {
          expect(winner.payoutMethod).toBe('crypto');
        }
      });
    });
  });

  describe('Prize Distribution', () => {
    it('should distribute prizes weighted by ticket count', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 100,
        minPrizeAmount: 1
      });

      const participants: Participant[] = [
        { id: '1', name: 'Alice', paypalEmail: 'alice@example.com', ticketCount: 10 },
        { id: '2', name: 'Bob', paypalEmail: 'bob@example.com', ticketCount: 1 }
      ];

      lottery.addParticipants(participants);
      const winners = lottery.selectWinners();

      // Find each winner
      const alice = winners.find(w => w.participant.id === '1');
      const bob = winners.find(w => w.participant.id === '2');

      if (alice && bob) {
        // Alice with 10 tickets should get significantly more than Bob with 1 ticket
        expect(alice.prizeAmount).toBeGreaterThan(bob.prizeAmount);
      }
    });
  });

  describe('Reset Functionality', () => {
    it('should clear participants when reset', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95
      });

      lottery.addParticipant({
        id: '1',
        name: 'Test User',
        paypalEmail: 'test@example.com',
        ticketCount: 5
      });

      expect(lottery.getStats().totalParticipants).toBe(1);

      lottery.reset();

      expect(lottery.getStats().totalParticipants).toBe(0);
      expect(lottery.getStats().totalTickets).toBe(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle single participant', () => {
      const lottery = new Lottery({
        totalPoolAmount: 1000,
        payoutPercentage: 95
      });

      lottery.addParticipant({
        id: '1',
        name: 'Only One',
        paypalEmail: 'one@example.com',
        ticketCount: 1
      });

      const winners = lottery.selectWinners();
      expect(winners.length).toBe(1);
      expect(winners[0].prizeAmount).toBe(950);
    });

    it('should handle large number of participants', () => {
      const lottery = new Lottery({
        totalPoolAmount: 10000,
        payoutPercentage: 95,
        minPrizeAmount: 10
      });

      const participants: Participant[] = [];
      for (let i = 1; i <= 100; i++) {
        participants.push({
          id: `${i}`,
          name: `User ${i}`,
          paypalEmail: `user${i}@example.com`,
          ticketCount: Math.floor(Math.random() * 10) + 1
        });
      }

      lottery.addParticipants(participants);
      const winners = lottery.selectWinners();

      expect(winners.length).toBeGreaterThan(0);
      const totalPrizes = winners.reduce((sum, w) => sum + w.prizeAmount, 0);
      expect(Math.abs(totalPrizes - 9500)).toBeLessThan(1);
    });
  });
});
