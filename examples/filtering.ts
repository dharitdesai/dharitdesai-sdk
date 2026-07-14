/**
 * Advanced filtering examples for the LOTR SDK
 *
 * Before running:
 * 1. Set your API key: export LOTR_API_KEY="your-api-key-here"
 * 2. Run: ts-node examples/filtering.ts
 */

import { LordOfTheRingsClient } from '../src';

async function filteringExamples() {
  const client = new LordOfTheRingsClient({
    apiKey: process.env.LOTR_API_KEY || 'your-api-key-here',
  });

  console.log('=== LOTR SDK Filtering Examples ===\n');

  try {
    // Example 1: Match filter
    console.log('1. Finding movies by exact name match...');
    const matchFilter = client.movies
      .createFilter()
      .match('name', 'The Fellowship of the Ring')
      .build();
    const matchedMovies = await client.movies.list(matchFilter);
    console.log(`Found ${matchedMovies.docs.length} movie(s):`);
    matchedMovies.docs.forEach((movie) => {
      console.log(`  - ${movie.name}`);
    });
    console.log();

    // Example 2: Numeric comparisons
    console.log('2. Finding movies with runtime > 150 minutes...');
    const runtimeFilter = client.movies
      .createFilter()
      .greaterThan('runtimeInMinutes', 150)
      .sort('runtimeInMinutes', 'desc')
      .build();
    const longMovies = await client.movies.list(runtimeFilter);
    console.log(`Found ${longMovies.docs.length} long movie(s):`);
    longMovies.docs.forEach((movie) => {
      console.log(`  - ${movie.name}: ${movie.runtimeInMinutes} minutes`);
    });
    console.log();

    // Example 3: Budget and box office analysis
    console.log('3. Finding movies with budget < 100M and high box office...');
    const budgetFilter = client.movies
      .createFilter()
      .lessThan('budgetInMillions', 100)
      .greaterThan('boxOfficeRevenueInMillions', 800)
      .sort('boxOfficeRevenueInMillions', 'desc')
      .build();
    const profitableMovies = await client.movies.list(budgetFilter);
    console.log(`Found ${profitableMovies.docs.length} profitable movie(s):`);
    profitableMovies.docs.forEach((movie) => {
      console.log(`  - ${movie.name}:`);
      console.log(`    Budget: $${movie.budgetInMillions}M`);
      console.log(`    Box Office: $${movie.boxOfficeRevenueInMillions}M`);
      console.log(`    ROI: ${(movie.boxOfficeRevenueInMillions / movie.budgetInMillions).toFixed(2)}x`);
    });
    console.log();

    // Example 4: Academy Awards filter
    console.log('4. Finding movies with 5+ Academy Award wins...');
    const awardsFilter = client.movies
      .createFilter()
      .greaterThanOrEqual('academyAwardWins', 5)
      .sort('academyAwardWins', 'desc')
      .build();
    const awardWinners = await client.movies.list(awardsFilter);
    console.log(`Found ${awardWinners.docs.length} award-winning movie(s):`);
    awardWinners.docs.forEach((movie) => {
      console.log(`  - ${movie.name}: ${movie.academyAwardWins} wins (${movie.academyAwardNominations} nominations)`);
    });
    console.log();

    // Example 5: Pagination
    console.log('5. Paginating through quotes...');
    for (let page = 1; page <= 3; page++) {
      const pageFilter = client.quotes
        .createFilter()
        .limit(2)
        .page(page)
        .build();
      const quotesPage = await client.quotes.list(pageFilter);
      console.log(`Page ${page} of ${quotesPage.pages}:`);
      quotesPage.docs.forEach((quote) => {
        console.log(`  - "${quote.dialog.substring(0, 50)}..."`);
      });
    }
    console.log();

    // Example 6: Sorting
    console.log('6. Movies sorted by Rotten Tomatoes score...');
    const sortFilter = client.movies
      .createFilter()
      .sort('rottenTomatoesScore', 'desc')
      .build();
    const sortedMovies = await client.movies.list(sortFilter);
    console.log(`Top rated movies:`);
    sortedMovies.docs.forEach((movie) => {
      console.log(`  - ${movie.name}: ${movie.rottenTomatoesScore}%`);
    });
    console.log();

    // Example 7: Complex filter combination
    console.log('7. Complex filter: High-budget, award-winning, well-rated movies...');
    const complexFilter = client.movies
      .createFilter()
      .greaterThan('budgetInMillions', 90)
      .greaterThanOrEqual('academyAwardWins', 2)
      .greaterThanOrEqual('rottenTomatoesScore', 90)
      .sort('academyAwardWins', 'desc')
      .build();
    const epicMovies = await client.movies.list(complexFilter);
    console.log(`Found ${epicMovies.docs.length} epic movie(s):`);
    epicMovies.docs.forEach((movie) => {
      console.log(`  - ${movie.name}:`);
      console.log(`    Budget: $${movie.budgetInMillions}M`);
      console.log(`    Awards: ${movie.academyAwardWins}`);
      console.log(`    RT Score: ${movie.rottenTomatoesScore}%`);
    });
    console.log();

    // Example 8: Filtering quotes from a specific movie
    console.log('8. Getting quotes from a specific movie with pagination...');
    const allMovies = await client.movies.list();
    if (allMovies.docs.length > 0) {
      const movieId = allMovies.docs[0]._id;
      const movieName = allMovies.docs[0].name;

      const quoteFilter = client.movies
        .createFilter()
        .limit(5)
        .build();

      const movieQuotes = await client.movies.getQuotes(movieId, quoteFilter);
      console.log(`Quotes from "${movieName}" (showing ${movieQuotes.docs.length} of ${movieQuotes.total}):`);
      movieQuotes.docs.forEach((quote, index) => {
        console.log(`  ${index + 1}. "${quote.dialog}"`);
      });
    }

    console.log('\n✓ All filtering examples completed successfully!');
  } catch (error: any) {
    console.error('Error:', error.message);
    if (error.statusCode) {
      console.error('Status Code:', error.statusCode);
    }
  }
}

// Run examples
if (require.main === module) {
  filteringExamples();
}

export { filteringExamples };
