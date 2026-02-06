# Quick Start Guide

## Installation

1. Clone the repository:
```bash
git clone https://github.com/HannesRammer/winning.git
cd winning
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your PayPal and crypto credentials
```

## Running the Lottery

### Basic Usage

Run the lottery with default configuration:
```bash
npm start
```

This will:
1. Load configuration from `.env`
2. Initialize the lottery with sample participants
3. Select winners using fair weighted random selection
4. Process payouts via PayPal and crypto
5. Generate a detailed report

### Development Mode

For development with quick recompilation:
```bash
npm run dev
```

## Configuration

Edit `.env` to customize:

```env
# Lottery Settings
LOTTERY_POOL_SIZE=1000          # Total prize pool
PAYOUT_PERCENTAGE=95            # Percentage to distribute (5% kept as fee)

# PayPal Settings
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_secret
PAYPAL_MODE=sandbox            # Use 'live' for production

# Crypto Settings (Ethereum)
ETHEREUM_NETWORK=sepolia       # Network to use
ETHEREUM_PRIVATE_KEY=your_key
ETHEREUM_RPC_URL=your_rpc_url
```

## Testing

Run all tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Generate coverage report:
```bash
npm run test:coverage
```

## How It Works

### 1. Fair Winner Selection
- Participants have weighted chances based on their ticket count
- More tickets = higher probability of winning
- No duplicate winners in a single draw

### 2. Prize Distribution Algorithm
```
Step 1: Calculate total payout (Pool × Payout%)
Step 2: Determine max winners (Payout ÷ Min Prize)
Step 3: Select winners via weighted random selection
Step 4: Distribute prizes:
   - Base: Ensure minimum prize for all
   - Bonus: Distribute remaining by ticket weight
```

### 3. Payment Processing
- Automatically routes to PayPal or crypto based on participant preferences
- Crypto addresses → Ethereum blockchain
- PayPal/Email addresses → PayPal Payouts API
- Handles errors and provides detailed transaction tracking

## API Usage

### Creating a Custom Lottery

```typescript
import { Lottery } from './src/lottery';
import { Participant } from './src/types';

// Initialize lottery
const lottery = new Lottery({
  totalPoolAmount: 5000,
  payoutPercentage: 95,
  minPrizeAmount: 25
});

// Add participants
lottery.addParticipants([
  {
    id: '1',
    name: 'Alice',
    paypalEmail: 'alice@example.com',
    ticketCount: 10
  },
  {
    id: '2',
    name: 'Bob',
    cryptoAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1',
    ticketCount: 5
  }
]);

// Select winners
const winners = lottery.selectWinners();

// Process payouts (requires payment processors)
// See src/index.ts for complete example
```

### Processing Payments

```typescript
import { PayPalProcessor } from './src/paypal-processor';
import { CryptoProcessor } from './src/crypto-processor';
import { PayoutManager } from './src/payout-manager';

const paypal = new PayPalProcessor(clientId, secret, 'sandbox');
const crypto = new CryptoProcessor('sepolia', rpcUrl, privateKey);
const manager = new PayoutManager(paypal, crypto);

const results = await manager.processAllPayouts(winners);
const report = manager.generateReport(winners, results);
console.log(report);
```

## Security Notes

⚠️ **Important Security Considerations:**

1. **Never commit `.env` file** - Contains sensitive credentials
2. **Use sandbox mode for testing** - Avoid real money transactions during development
3. **Validate addresses** - System validates Ethereum addresses automatically
4. **Private key security** - Store private keys securely, use hardware wallets in production
5. **Rate limiting** - Implement rate limiting for production use
6. **Audit smart contracts** - If using custom smart contracts, have them audited

## Production Checklist

Before deploying to production:

- [ ] Configure real PayPal credentials with live mode
- [ ] Set up production Ethereum wallet with secure key management
- [ ] Implement proper logging and monitoring
- [ ] Add rate limiting for API endpoints
- [ ] Set up database for participant and transaction records
- [ ] Configure backup and disaster recovery
- [ ] Add authentication and authorization
- [ ] Implement fraud detection mechanisms
- [ ] Test with small amounts first
- [ ] Review and comply with gambling/lottery regulations in your jurisdiction

## Troubleshooting

### PayPal Payouts Fail
- Verify PayPal credentials are correct
- Check that account has Payouts API enabled
- Ensure sufficient balance in PayPal account
- Verify recipient email addresses are valid

### Crypto Transactions Fail
- Check Ethereum network is accessible
- Verify wallet has sufficient ETH for gas fees
- Ensure RPC URL is correct and responsive
- Validate recipient addresses are valid Ethereum addresses

### Tests Fail
- Run `npm install` to ensure all dependencies are installed
- Check Node.js version (requires Node 14+)
- Clear jest cache: `npx jest --clearCache`

## Support

For issues or questions:
- Check the README.md for detailed documentation
- Review examples in `examples/` directory
- Run tests to verify setup: `npm test`
- Check GitHub issues

## License

ISC
