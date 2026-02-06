import { PayPalProcessor } from '../src/paypal-processor';
import { Winner } from '../src/types';

describe('PayPalProcessor', () => {
  let processor: PayPalProcessor;

  beforeEach(() => {
    processor = new PayPalProcessor('test_client_id', 'test_secret', 'sandbox');
  });

  describe('Configuration', () => {
    it('should be configured with valid credentials', () => {
      expect(processor.isConfigured()).toBe(true);
    });

    it('should not be configured without credentials', () => {
      const emptyProcessor = new PayPalProcessor('', '', 'sandbox');
      expect(emptyProcessor.isConfigured()).toBe(false);
    });
  });

  describe('Payout Processing', () => {
    it('should successfully process payout with valid email', async () => {
      const winner: Winner = {
        participant: {
          id: '1',
          name: 'Test User',
          paypalEmail: 'test@example.com',
          ticketCount: 5
        },
        prizeAmount: 100,
        payoutMethod: 'paypal'
      };

      const result = await processor.processPayout(winner);

      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
      expect(result.transactionId).toContain('PAYPAL-');
    });

    it('should fail when no PayPal email provided', async () => {
      const winner: Winner = {
        participant: {
          id: '1',
          name: 'Test User',
          ticketCount: 5
        },
        prizeAmount: 100,
        payoutMethod: 'paypal'
      };

      const result = await processor.processPayout(winner);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should use regular email if PayPal email not provided', async () => {
      const winner: Winner = {
        participant: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
          ticketCount: 5
        },
        prizeAmount: 100,
        payoutMethod: 'paypal'
      };

      const result = await processor.processPayout(winner);

      expect(result.success).toBe(true);
    });
  });

  describe('Batch Processing', () => {
    it('should process multiple payouts', async () => {
      const winners: Winner[] = [
        {
          participant: { id: '1', name: 'User 1', paypalEmail: 'user1@example.com', ticketCount: 3 },
          prizeAmount: 100,
          payoutMethod: 'paypal'
        },
        {
          participant: { id: '2', name: 'User 2', paypalEmail: 'user2@example.com', ticketCount: 5 },
          prizeAmount: 200,
          payoutMethod: 'paypal'
        }
      ];

      const results = await processor.batchPayouts(winners);

      expect(results.size).toBe(2);
      expect(results.get('1')?.success).toBe(true);
      expect(results.get('2')?.success).toBe(true);
    });
  });
});
