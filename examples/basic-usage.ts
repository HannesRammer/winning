import { Lottery } from '../src/lottery';
import { Participant } from '../src/types';

/**
 * Example demonstrating basic lottery usage
 */
function basicExample() {
  console.log('=== Basic Lottery Example ===\n');

  // Create a lottery with $1000 pool, paying out 95%
  const lottery = new Lottery({
    totalPoolAmount: 1000,
    payoutPercentage: 95,
    minPrizeAmount: 10
  });

  // Add participants
  const participants: Participant[] = [
    { id: '1', name: 'Alice', paypalEmail: 'alice@example.com', ticketCount: 10 },
    { id: '2', name: 'Bob', cryptoAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1', ticketCount: 5 },
    { id: '3', name: 'Charlie', paypalEmail: 'charlie@example.com', ticketCount: 3 }
  ];

  lottery.addParticipants(participants);

  // Get stats
  const stats = lottery.getStats();
  console.log('Statistics:', stats);

  // Select winners
  const winners = lottery.selectWinners();
  console.log('\nWinners:', winners.length);
  winners.forEach(w => {
    console.log(`- ${w.participant.name}: $${w.prizeAmount.toFixed(2)} via ${w.payoutMethod}`);
  });
}

/**
 * Example with many participants
 */
function largeScaleExample() {
  console.log('\n=== Large Scale Lottery Example ===\n');

  const lottery = new Lottery({
    totalPoolAmount: 10000,
    payoutPercentage: 95,
    minPrizeAmount: 50
  });

  // Generate 50 participants
  const participants: Participant[] = [];
  for (let i = 1; i <= 50; i++) {
    participants.push({
      id: `${i}`,
      name: `Participant ${i}`,
      paypalEmail: i % 2 === 0 ? `user${i}@example.com` : undefined,
      cryptoAddress: i % 2 === 1 ? `0x${i.toString().padStart(40, '0')}` : undefined,
      ticketCount: Math.floor(Math.random() * 10) + 1
    });
  }

  lottery.addParticipants(participants);

  const stats = lottery.getStats();
  console.log('Statistics:');
  console.log(`  Participants: ${stats.totalParticipants}`);
  console.log(`  Total Tickets: ${stats.totalTickets}`);
  console.log(`  Pool: $${stats.totalPoolAmount}`);
  console.log(`  Payout: $${stats.totalPayout}`);

  const winners = lottery.selectWinners();
  console.log(`\nSelected ${winners.length} winners`);
  
  const totalPayout = winners.reduce((sum, w) => sum + w.prizeAmount, 0);
  console.log(`Total distributed: $${totalPayout.toFixed(2)}`);
}

// Run examples
if (require.main === module) {
  basicExample();
  largeScaleExample();
}
