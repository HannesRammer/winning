# Winning - Fair Lottery System

A lottery system that aims to pay out as much to as many people as possible using PayPal and cryptocurrency with standard tools.

## Features

- **Fair Winner Selection**: Weighted random selection based on ticket count
- **Maximum Payout Distribution**: Aims to maximize both the amount and number of winners
- **Multiple Payment Methods**: Supports both PayPal and cryptocurrency (Ethereum) payouts
- **Configurable**: Easy configuration via environment variables
- **Transparent**: Detailed reporting of all payouts and transactions

## How It Works

The lottery system uses a fair distribution algorithm:

1. **Weighted Selection**: Winners are selected randomly, weighted by their ticket count
2. **Fair Distribution**: Prize pool is distributed to maximize number of winners while ensuring minimum prize amounts
3. **Automatic Routing**: Payouts are automatically routed to PayPal or crypto based on participant preferences

## Installation

```bash
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
# PayPal Configuration
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_MODE=sandbox

# Crypto Configuration (Ethereum)
ETHEREUM_NETWORK=sepolia
ETHEREUM_PRIVATE_KEY=your_ethereum_private_key
ETHEREUM_RPC_URL=https://sepolia.infura.io/v3/your_infura_key

# Lottery Configuration
LOTTERY_POOL_SIZE=1000
PAYOUT_PERCENTAGE=95
```

## Usage

### Build the project

```bash
npm run build
```

### Run the lottery

```bash
npm start
```

### Development mode

```bash
npm run dev
```

## Project Structure

```
winning/
├── src/
│   ├── index.ts              # Main entry point
│   ├── lottery.ts            # Core lottery logic
│   ├── types.ts              # TypeScript interfaces
│   ├── paypal-processor.ts   # PayPal payment processor
│   ├── crypto-processor.ts   # Cryptocurrency payment processor
│   └── payout-manager.ts     # Payout coordination
├── dist/                     # Compiled JavaScript
├── .env.example              # Example configuration
├── tsconfig.json             # TypeScript configuration
└── package.json
```

## API Overview

### Lottery Class

```typescript
import { Lottery } from './lottery';

const lottery = new Lottery({
  totalPoolAmount: 1000,
  payoutPercentage: 95,
  minPrizeAmount: 10
});

// Add participants
lottery.addParticipant({
  id: '1',
  name: 'Alice',
  paypalEmail: 'alice@example.com',
  ticketCount: 5
});

// Select winners
const winners = lottery.selectWinners();
```

### Payment Processing

```typescript
import { PayoutManager } from './payout-manager';
import { PayPalProcessor } from './paypal-processor';
import { CryptoProcessor } from './crypto-processor';

const paypalProcessor = new PayPalProcessor(clientId, clientSecret, 'sandbox');
const cryptoProcessor = new CryptoProcessor('sepolia', rpcUrl, privateKey);

const payoutManager = new PayoutManager(paypalProcessor, cryptoProcessor);
const results = await payoutManager.processAllPayouts(winners);
```

## Payment Methods

### PayPal

- Uses PayPal Payouts API
- Requires PayPal Business account credentials
- Supports both sandbox and live modes

### Cryptocurrency

- Supports Ethereum and ERC-20 tokens
- Uses Web3.js for blockchain transactions
- Configurable for different networks (mainnet, sepolia, etc.)

## Algorithm Details

The lottery algorithm ensures:

1. **Fairness**: Winners are selected based on ticket weight
2. **Maximum Winners**: Calculates the maximum number of winners possible with minimum prize
3. **Proportional Distribution**: Base minimum for all, then additional weighted distribution
4. **No Duplicates**: Each participant can only win once per draw

## Security Notes

- Never commit `.env` file to version control
- Use environment variables for all sensitive data
- In production, use live PayPal mode and mainnet for crypto
- Implement additional security measures for production use

## License

ISC
