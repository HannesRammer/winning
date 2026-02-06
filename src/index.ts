import * as dotenv from 'dotenv';
import { Lottery } from './lottery';
import { PayPalProcessor } from './paypal-processor';
import { CryptoProcessor } from './crypto-processor';
import { PayoutManager } from './payout-manager';
import { Participant } from './types';

// Load environment variables
dotenv.config();

/**
 * Main entry point for the lottery system
 */
async function main() {
  console.log('=== Winning Lottery System ===\n');

  // Initialize lottery with configuration
  const lottery = new Lottery({
    totalPoolAmount: Number(process.env.LOTTERY_POOL_SIZE) || 1000,
    payoutPercentage: Number(process.env.PAYOUT_PERCENTAGE) || 95,
    minPrizeAmount: 10 // Minimum $10 per winner
  });

  // Add sample participants
  const participants: Participant[] = [
    {
      id: '1',
      name: 'Alice Johnson',
      paypalEmail: 'alice@example.com',
      ticketCount: 5
    },
    {
      id: '2',
      name: 'Bob Smith',
      cryptoAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1',
      ticketCount: 3
    },
    {
      id: '3',
      name: 'Charlie Brown',
      paypalEmail: 'charlie@example.com',
      cryptoAddress: '0x892d35Cc6634C0532925a3b844Bc9e7595f0bEb2',
      ticketCount: 2
    },
    {
      id: '4',
      name: 'Diana Prince',
      paypalEmail: 'diana@example.com',
      ticketCount: 4
    },
    {
      id: '5',
      name: 'Ethan Hunt',
      cryptoAddress: '0x992d35Cc6634C0532925a3b844Bc9e7595f0bEb3',
      ticketCount: 1
    }
  ];

  lottery.addParticipants(participants);

  // Display lottery statistics
  const stats = lottery.getStats();
  console.log('Lottery Statistics:');
  console.log(`  Total Participants: ${stats.totalParticipants}`);
  console.log(`  Total Tickets: ${stats.totalTickets}`);
  console.log(`  Pool Amount: $${stats.totalPoolAmount}`);
  console.log(`  Payout Amount: $${stats.totalPayout} (${stats.payoutPercentage}%)`);
  console.log('');

  // Select winners
  console.log('Selecting winners...\n');
  const winners = lottery.selectWinners();

  console.log(`Selected ${winners.length} winners:\n`);
  winners.forEach((winner, index) => {
    console.log(`${index + 1}. ${winner.participant.name}`);
    console.log(`   Prize: $${winner.prizeAmount.toFixed(2)}`);
    console.log(`   Method: ${winner.payoutMethod}`);
    console.log(`   Tickets: ${winner.participant.ticketCount}`);
    console.log('');
  });

  // Initialize payment processors
  const paypalProcessor = new PayPalProcessor(
    process.env.PAYPAL_CLIENT_ID || 'demo_client_id',
    process.env.PAYPAL_CLIENT_SECRET || 'demo_client_secret',
    (process.env.PAYPAL_MODE as 'sandbox' | 'live') || 'sandbox'
  );

  const cryptoProcessor = new CryptoProcessor(
    process.env.ETHEREUM_NETWORK || 'sepolia',
    process.env.ETHEREUM_RPC_URL,
    process.env.ETHEREUM_PRIVATE_KEY
  );

  // Check configuration
  const config = { paypal: paypalProcessor.isConfigured(), crypto: cryptoProcessor.isConfigured() };
  console.log('Payment Processor Configuration:');
  console.log(`  PayPal: ${config.paypal ? '✓ Configured' : '✗ Not configured (using demo mode)'}`);
  console.log(`  Crypto: ${config.crypto ? '✓ Configured' : '✗ Not configured (using demo mode)'}`);
  console.log('');

  // Process payouts
  const payoutManager = new PayoutManager(paypalProcessor, cryptoProcessor);
  const results = await payoutManager.processAllPayouts(winners);

  // Generate and display report
  const report = payoutManager.generateReport(winners, results);
  console.log(report);

  console.log('Lottery completed successfully!');
}

// Run the lottery
if (require.main === module) {
  main().catch(error => {
    console.error('Error running lottery:', error);
    process.exit(1);
  });
}

export { main };
