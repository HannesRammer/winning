import { CryptoProcessor } from '../src/crypto-processor';
import { Winner } from '../src/types';

describe('CryptoProcessor', () => {
  let processor: CryptoProcessor;

  beforeEach(() => {
    processor = new CryptoProcessor('sepolia', 'https://sepolia.infura.io/v3/test', 'test_private_key');
  });

  describe('Configuration', () => {
    it('should be configured with valid credentials', () => {
      expect(processor.isConfigured()).toBe(true);
    });

    it('should not be configured without RPC URL or private key', () => {
      const emptyProcessor = new CryptoProcessor('sepolia');
      expect(emptyProcessor.isConfigured()).toBe(false);
    });
  });

  describe('Address Validation', () => {
    it('should process payout with valid Ethereum address', async () => {
      const winner: Winner = {
        participant: {
          id: '1',
          name: 'Test User',
          cryptoAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1',
          ticketCount: 5
        },
        prizeAmount: 100,
        payoutMethod: 'crypto'
      };

      const result = await processor.processPayout(winner);

      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
      expect(result.transactionId).toMatch(/^0x[a-fA-F0-9]{64}$/);
    });

    it('should fail with invalid Ethereum address', async () => {
      const winner: Winner = {
        participant: {
          id: '1',
          name: 'Test User',
          cryptoAddress: 'invalid_address',
          ticketCount: 5
        },
        prizeAmount: 100,
        payoutMethod: 'crypto'
      };

      const result = await processor.processPayout(winner);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid cryptocurrency address');
    });

    it('should fail when no crypto address provided', async () => {
      const winner: Winner = {
        participant: {
          id: '1',
          name: 'Test User',
          ticketCount: 5
        },
        prizeAmount: 100,
        payoutMethod: 'crypto'
      };

      const result = await processor.processPayout(winner);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('Batch Processing', () => {
    it('should process multiple crypto payouts', async () => {
      const winners: Winner[] = [
        {
          participant: {
            id: '1',
            name: 'User 1',
            cryptoAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1',
            ticketCount: 3
          },
          prizeAmount: 100,
          payoutMethod: 'crypto'
        },
        {
          participant: {
            id: '2',
            name: 'User 2',
            cryptoAddress: '0x892d35Cc6634C0532925a3b844Bc9e7595f0bEb2',
            ticketCount: 5
          },
          prizeAmount: 200,
          payoutMethod: 'crypto'
        }
      ];

      const results = await processor.batchPayouts(winners);

      expect(results.size).toBe(2);
      expect(results.get('1')?.success).toBe(true);
      expect(results.get('2')?.success).toBe(true);
    });
  });

  describe('Gas Fee Estimation', () => {
    it('should estimate gas fees', async () => {
      const gasFees = await processor.estimateGasFees(10);

      expect(gasFees).toBeGreaterThan(0);
      expect(typeof gasFees).toBe('number');
    });
  });
});
