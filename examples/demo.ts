/**
 * Main demonstration file for the LOTR SDK
 *
 * This file runs all example files in sequence to demonstrate
 * the full capabilities of the SDK.
 *
 * Before running:
 * 1. Install dependencies: npm install
 * 2. Build the SDK: npm run build
 * 3. Set your API key: export LOTR_API_KEY="your-api-key-here"
 * 4. Run: npm run demo
 */

import { basicUsageExamples } from './basic-usage';
import { filteringExamples } from './filtering';
import { errorHandlingExamples } from './error-handling';

async function runAllDemos() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║     Lord of the Rings SDK - Complete Demonstration    ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log();

  // Check for API key
  if (!process.env.LOTR_API_KEY || process.env.LOTR_API_KEY === 'your-api-key-here') {
    console.warn('⚠️  WARNING: LOTR_API_KEY environment variable not set!');
    console.warn('Please set your API key before running the demos:');
    console.warn('  export LOTR_API_KEY="your-api-key-here"');
    console.warn();
    console.warn('Get your API key from: https://the-one-api.dev/sign-up');
    console.warn();
    console.warn('Continuing with placeholder key (will likely fail)...');
    console.warn();
  }

  try {
    // Run basic usage examples
    await basicUsageExamples();
    console.log('\n' + '─'.repeat(60) + '\n');

    // Run filtering examples
    await filteringExamples();
    console.log('\n' + '─'.repeat(60) + '\n');

    // Run error handling examples
    await errorHandlingExamples();
    console.log('\n' + '─'.repeat(60) + '\n');

    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║          All demonstrations completed! 🎉             ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log();
    console.log('Next steps:');
    console.log('  1. Check out the README.md for more information');
    console.log('  2. Read design.md to understand the architecture');
    console.log('  3. Run tests with: npm test');
    console.log('  4. Explore the source code in the src/ directory');
    console.log();
  } catch (error: any) {
    console.error('\n❌ Demo failed with error:', error.message);
    if (error.statusCode) {
      console.error('Status Code:', error.statusCode);
    }
    console.error('\nPlease ensure:');
    console.error('  1. Your API key is valid and set correctly');
    console.error('  2. You have an active internet connection');
    console.error('  3. The API is currently accessible');
    process.exit(1);
  }
}

// Run all demos
if (require.main === module) {
  runAllDemos();
}

export { runAllDemos };
