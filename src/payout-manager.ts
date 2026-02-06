import { Winner, PaymentResult } from './types';
import { PayPalProcessor } from './paypal-processor';
import { CryptoProcessor } from './crypto-processor';

/**
 * Payout Manager coordinates all payment processing
 * Routes payments to appropriate processors (PayPal or Crypto)
 */
export class PayoutManager {
  private paypalProcessor: PayPalProcessor;
  private cryptoProcessor: CryptoProcessor;

  constructor(paypalProcessor: PayPalProcessor, cryptoProcessor: CryptoProcessor) {
    this.paypalProcessor = paypalProcessor;
    this.cryptoProcessor = cryptoProcessor;
  }

  /**
   * Process all payouts for winners
   * Routes each payment to the appropriate processor
   */
  async processAllPayouts(winners: Winner[]): Promise<Map<string, PaymentResult>> {
    const results = new Map<string, PaymentResult>();

    // Separate winners by payout method
    const paypalWinners = winners.filter(w => w.payoutMethod === 'paypal');
    const cryptoWinners = winners.filter(w => w.payoutMethod === 'crypto');

    console.log(`\n=== Processing Payouts ===`);
    console.log(`Total winners: ${winners.length}`);
    console.log(`PayPal payouts: ${paypalWinners.length}`);
    console.log(`Crypto payouts: ${cryptoWinners.length}\n`);

    // Process PayPal payouts
    if (paypalWinners.length > 0) {
      console.log('Processing PayPal payouts...');
      const paypalResults = await this.paypalProcessor.batchPayouts(paypalWinners);
      paypalResults.forEach((result, id) => results.set(id, result));
    }

    // Process crypto payouts
    if (cryptoWinners.length > 0) {
      console.log('\nProcessing crypto payouts...');
      const cryptoResults = await this.cryptoProcessor.batchPayouts(cryptoWinners);
      cryptoResults.forEach((result, id) => results.set(id, result));
    }

    return results;
  }

  /**
   * Generate a payout report
   */
  generateReport(winners: Winner[], results: Map<string, PaymentResult>): string {
    let report = '\n=== Payout Report ===\n\n';
    
    let successCount = 0;
    let failureCount = 0;
    let totalAmount = 0;

    winners.forEach(winner => {
      const result = results.get(winner.participant.id);
      const status = result?.success ? '✓' : '✗';
      
      if (result?.success) {
        successCount++;
      } else {
        failureCount++;
      }
      
      totalAmount += winner.prizeAmount;

      report += `${status} ${winner.participant.name} (${winner.participant.id})\n`;
      report += `  Prize: $${winner.prizeAmount.toFixed(2)}\n`;
      report += `  Method: ${winner.payoutMethod}\n`;
      
      if (result?.success && result.transactionId) {
        report += `  Transaction: ${result.transactionId}\n`;
      } else if (result?.error) {
        report += `  Error: ${result.error}\n`;
      }
      
      report += '\n';
    });

    report += `=== Summary ===\n`;
    report += `Successful payouts: ${successCount}\n`;
    report += `Failed payouts: ${failureCount}\n`;
    report += `Total amount distributed: $${totalAmount.toFixed(2)}\n`;

    return report;
  }

  /**
   * Verify all payment processors are configured
   */
  isConfigured(): { paypal: boolean; crypto: boolean } {
    return {
      paypal: this.paypalProcessor.isConfigured(),
      crypto: this.cryptoProcessor.isConfigured()
    };
  }
}
