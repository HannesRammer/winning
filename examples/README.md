# Examples

This directory contains example usage of the lottery system.

## Running Examples

Build the project first:
```bash
npm run build
```

Then compile and run examples:
```bash
npx tsc examples/basic-usage.ts --outDir dist/examples
node dist/examples/basic-usage.js
```

## Available Examples

### basic-usage.ts
Demonstrates basic lottery functionality including:
- Creating a lottery
- Adding participants
- Selecting winners
- Large-scale lottery with many participants
