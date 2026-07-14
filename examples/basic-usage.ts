/**
 * Basic usage examples for the LOTR SDK
 *
 * Before running:
 * 1. Set your API key: export LOTR_API_KEY="your-api-key-here"
 * 2. Run: npm run demo
 */

import { LordOfTheRingsClient } from '../src';

async function basicUsageExamples() {
  // Initialize the client with your API key
  const client = new LordOfTheRingsClient({
    apiKey: process.env.LOTR_API_KEY || 'your-api-key-here',
  });

  console.log('=== LOTR SDK Basic Usage Examples ===\n');

  try {
    // Example 1: Get all movies
    console.log('1. Fetching all movies...');
    const movies = await client.movies.list();
    console.log(`Found ${movies.total} movies:`);
    movies.docs.forEach((movie) => {
      console.log(`  - ${movie.name} (${movie.runtimeInMinutes} min)`);
    });
    console.log();

    // Example 2: Get a specific movie by ID
    if (movies.docs.length > 0) {
      const firstMovieId = movies.docs[0]._id;
      console.log(`2. Fetching movie with ID: ${firstMovieId}...`);
      const movie = await client.movies.get(firstMovieId);
      console.log(`Movie: ${movie.name}`);
      console.log(`  Budget: $${movie.budgetInMillions}M`);
      console.log(`  Box Office: $${movie.boxOfficeRevenueInMillions}M`);
      console.log(`  Academy Awards: ${movie.academyAwardWins} wins from ${movie.academyAwardNominations} nominations`);
      console.log(`  Rotten Tomatoes: ${movie.rottenTomatoesScore}%`);
      console.log();

      // Example 3: Get quotes from a specific movie
      console.log(`3. Fetching quotes from "${movie.name}"...`);
      const movieQuotes = await client.movies.getQuotes(firstMovieId);
      console.log(`Found ${movieQuotes.total} quotes from this movie`);
      movieQuotes.docs.slice(0, 3).forEach((quote) => {
        console.log(`  - "${quote.dialog}"`);
      });
      console.log();
    }

    // Example 4: Get all quotes
    console.log('4. Fetching all quotes (limited to 5)...');
    const filters = client.quotes.createFilter().limit(5).build();
    const quotes = await client.quotes.list(filters);
    console.log(`Showing ${quotes.docs.length} of ${quotes.total} total quotes:`);
    quotes.docs.forEach((quote) => {
      console.log(`  - "${quote.dialog}"`);
    });
    console.log();

    // Example 5: Get a specific quote by ID
    if (quotes.docs.length > 0) {
      const firstQuoteId = quotes.docs[0]._id;
      console.log(`5. Fetching quote with ID: ${firstQuoteId}...`);
      const quote = await client.quotes.get(firstQuoteId);
      console.log(`Quote: "${quote.dialog}"`);
      console.log(`  Movie ID: ${quote.movie}`);
      console.log(`  Character ID: ${quote.character}`);
      console.log();
    }

    // Example 6: Get movie with its quotes (combined operation)
    if (movies.docs.length > 0) {
      const movieId = movies.docs[0]._id;
      console.log('6. Fetching movie with its quotes (combined)...');
      const result = await client.movies.getWithQuotes(movieId);
      console.log(`Movie: ${result.movie.name}`);
      console.log(`Quotes: ${result.quotes.total} total`);
      result.quotes.docs.slice(0, 2).forEach((quote) => {
        console.log(`  - "${quote.dialog}"`);
      });
    }

    console.log('\n✓ All examples completed successfully!');
  } catch (error: any) {
    console.error('Error:', error.message);
    if (error.statusCode) {
      console.error('Status Code:', error.statusCode);
    }
  }
}

// Run examples
if (require.main === module) {
  basicUsageExamples();
}

export { basicUsageExamples };
