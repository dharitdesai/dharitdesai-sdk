/**
 * Examples showing the new QueryOptions approach
 * Compare with the fluent FilterBuilder approach
 */

import { LordOfTheRingsClient } from '../src';

async function queryOptionsExamples() {
  const client = new LordOfTheRingsClient({
    apiKey: process.env.LOTR_API_KEY || 'your-api-key-here',
  });

  console.log('=== QueryOptions vs FilterBuilder Examples ===\n');

  // ============================================
  // Example 1: Simple filtering
  // ============================================
  console.log('1. Simple filtering\n');

  console.log('OLD WAY (FilterBuilder - still supported):');
  console.log(`
const filter = client.movies.createFilter()
  .greaterThan('budgetInMillions', 90)
  .sort('name', 'asc')
  .limit(10)
  .build();

const movies = await client.movies.list(filter);
  `);

  console.log('NEW WAY (QueryOptions - more concise):');
  console.log(`
const movies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  sort: { field: 'name', direction: 'asc' },
  limit: 10
});
  `);

  // ============================================
  // Example 2: Multiple filters
  // ============================================
  console.log('\n2. Multiple filters\n');

  console.log('OLD WAY (FilterBuilder):');
  console.log(`
const filter = client.movies.createFilter()
  .greaterThan('budgetInMillions', 90)
  .lessThan('runtimeInMinutes', 200)
  .greaterThanOrEqual('rottenTomatoesScore', 85)
  .sort('academyAwardWins', 'desc')
  .limit(5)
  .build();
  `);

  console.log('NEW WAY (QueryOptions):');
  console.log(`
await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  lessThan: { runtimeInMinutes: 200 },
  greaterThanOrEqual: { rottenTomatoesScore: 85 },
  sort: { field: 'academyAwardWins', direction: 'desc' },
  limit: 5
});
  `);

  // ============================================
  // Example 3: Match filters
  // ============================================
  console.log('\n3. Match filters\n');

  console.log('OLD WAY:');
  console.log(`
const filter = client.movies.createFilter()
  .match('name', 'The Fellowship of the Ring')
  .build();
  `);

  console.log('NEW WAY:');
  console.log(`
await client.movies.list({
  match: { name: 'The Fellowship of the Ring' }
});
  `);

  // ============================================
  // Example 4: Array filters (include/exclude)
  // ============================================
  console.log('\n4. Array filters\n');

  console.log('OLD WAY:');
  console.log(`
const filter = client.movies.createFilter()
  .include('name', ['Movie1', 'Movie2'])
  .build();
  `);

  console.log('NEW WAY:');
  console.log(`
await client.movies.list({
  include: { name: ['Movie1', 'Movie2'] }
});
  `);

  // ============================================
  // Example 5: Regex and exists
  // ============================================
  console.log('\n5. Regex and exists filters\n');

  console.log('OLD WAY:');
  console.log(`
const filter = client.movies.createFilter()
  .regex('name', 'Lord.*')
  .exists('rottenTomatoesScore', true)
  .build();
  `);

  console.log('NEW WAY:');
  console.log(`
await client.movies.list({
  regex: { name: 'Lord.*' },
  exists: ['rottenTomatoesScore']
});
  `);

  // ============================================
  // Example 6: Complex query
  // ============================================
  console.log('\n6. Complex query with multiple filter types\n');

  console.log('NEW WAY (QueryOptions - all in one object):');
  console.log(`
await client.movies.list({
  match: { name: 'The Two Towers' },
  greaterThan: { budgetInMillions: 90 },
  lessThan: { runtimeInMinutes: 200 },
  greaterThanOrEqual: { academyAwardWins: 2 },
  include: { name: ['Movie1', 'Movie2'] },
  regex: { name: 'Lord.*' },
  exists: ['rottenTomatoesScore'],
  sort: { field: 'name', direction: 'asc' },
  limit: 10,
  page: 1
});
  `);

  // ============================================
  // Example 7: Quotes with filtering
  // ============================================
  console.log('\n7. Filtering quotes\n');

  console.log('NEW WAY:');
  console.log(`
await client.quotes.list({
  match: { movie: 'movie-id' },
  limit: 5,
  page: 1
});
  `);

  // ============================================
  // Example 8: Movie quotes with filtering
  // ============================================
  console.log('\n8. Movie quotes with filtering\n');

  console.log('NEW WAY:');
  console.log(`
await client.movies.getQuotes('movie-id', {
  limit: 10,
  sort: { field: 'dialog', direction: 'asc' }
});
  `);

  // ============================================
  // Real example if API key is set
  // ============================================
  if (process.env.LOTR_API_KEY && process.env.LOTR_API_KEY !== 'your-api-key-here') {
    console.log('\n=== Real API Examples ===\n');

    try {
      // Example with QueryOptions
      console.log('Fetching movies with budget > 90M (QueryOptions):');
      const moviesWithOptions = await client.movies.list({
        greaterThan: { budgetInMillions: 90 },
        sort: { field: 'name', direction: 'asc' },
        limit: 3
      });

      console.log(`Found ${moviesWithOptions.total} movies:`);
      moviesWithOptions.docs.forEach((movie) => {
        console.log(`  - ${movie.name}: $${movie.budgetInMillions}M`);
      });

      // Same example with FilterBuilder
      console.log('\nFetching movies with budget > 90M (FilterBuilder):');
      const filterBuilder = client.movies.createFilter()
        .greaterThan('budgetInMillions', 90)
        .sort('name', 'asc')
        .limit(3)
        .build();

      const moviesWithBuilder = await client.movies.list(filterBuilder);

      console.log(`Found ${moviesWithBuilder.total} movies:`);
      moviesWithBuilder.docs.forEach((movie) => {
        console.log(`  - ${movie.name}: $${movie.budgetInMillions}M`);
      });

      console.log('\n✓ Both approaches return the same results!');
    } catch (error: any) {
      console.error('Error:', error.message);
    }
  }

  console.log('\n=== Summary ===\n');
  console.log('QueryOptions Benefits:');
  console.log('  ✓ More concise - single object instead of chaining');
  console.log('  ✓ Easier to construct dynamically');
  console.log('  ✓ Better for passing around as configuration');
  console.log('  ✓ Familiar object structure');

  console.log('\nFilterBuilder Benefits:');
  console.log('  ✓ Better IDE autocomplete (method by method)');
  console.log('  ✓ More discoverable for new users');
  console.log('  ✓ Fluent, chainable API');
  console.log('  ✓ Self-documenting code');

  console.log('\n💡 Use whichever style you prefer - both are fully supported!\n');
}

if (require.main === module) {
  queryOptionsExamples();
}

export { queryOptionsExamples };
