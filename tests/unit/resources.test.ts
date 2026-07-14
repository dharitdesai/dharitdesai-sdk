import { MovieResource } from '../../src/resources/movie';
import { QuoteResource } from '../../src/resources/quote';
import { HttpClient } from '../../src/http/client';
import { FilterBuilder } from '../../src/filters/builder';

// Mock HttpClient
jest.mock('../../src/http/client');

describe('MovieResource', () => {
  let mockClient: jest.Mocked<HttpClient>;
  let movieResource: MovieResource;

  beforeEach(() => {
    mockClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    } as any;

    movieResource = new MovieResource(mockClient);
  });

  describe('list', () => {
    it('should call client.get with correct endpoint', async () => {
      const mockResponse = { docs: [], total: 0, limit: 10, offset: 0, page: 1, pages: 1 };
      mockClient.get.mockResolvedValue(mockResponse);

      await movieResource.list();

      expect(mockClient.get).toHaveBeenCalledWith('/movie', undefined);
    });

    it('should pass filter options to client', async () => {
      const mockResponse = { docs: [], total: 0, limit: 10, offset: 0, page: 1, pages: 1 };
      mockClient.get.mockResolvedValue(mockResponse);

      const options = { limit: 5, page: 1 };

      await movieResource.list(options);

      expect(mockClient.get).toHaveBeenCalledWith('/movie', expect.objectContaining({
        limit: 5,
        page: 1,
      }));
    });
  });

  describe('get', () => {
    it('should call client.get with ID endpoint', async () => {
      const mockDoc = { _id: '123', name: 'test' };
      const mockResponse = { docs: [mockDoc], total: 1, limit: 1, offset: 0, page: 1, pages: 1 };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await movieResource.get('123');

      expect(mockClient.get).toHaveBeenCalledWith('/movie/123');
      expect(result).toEqual(mockDoc);
    });

    it('should throw error if movie not found', async () => {
      const mockResponse = { docs: [], total: 0, limit: 1, offset: 0, page: 1, pages: 1 };
      mockClient.get.mockResolvedValue(mockResponse);

      await expect(movieResource.get('invalid')).rejects.toThrow();
    });
  });

  describe('getQuotes', () => {
    it('should call correct endpoint for movie quotes', async () => {
      const mockResponse = { docs: [], total: 0, limit: 10, offset: 0, page: 1, pages: 1 };
      mockClient.get.mockResolvedValue(mockResponse);

      await movieResource.getQuotes('movie-123');

      expect(mockClient.get).toHaveBeenCalledWith('/movie/movie-123/quote', undefined);
    });

    it('should pass filters to quotes endpoint', async () => {
      const mockResponse = { docs: [], total: 0, limit: 10, offset: 0, page: 1, pages: 1 };
      mockClient.get.mockResolvedValue(mockResponse);

      const options = new FilterBuilder().limit(5).build();

      await movieResource.getQuotes('movie-123', options);

      expect(mockClient.get).toHaveBeenCalledWith('/movie/movie-123/quote', expect.objectContaining({
        limit: 5,
      }));
    });
  });

  describe('getWithQuotes', () => {
    it('should fetch movie and its quotes', async () => {
      const mockMovie = { _id: 'movie-123', name: 'The Fellowship of the Ring' };
      const mockQuotes = [{ _id: 'quote-1', dialog: 'You shall not pass!' }];

      mockClient.get
        .mockResolvedValueOnce({ docs: [mockMovie], total: 1, limit: 1, offset: 0, page: 1, pages: 1 })
        .mockResolvedValueOnce({ docs: mockQuotes, total: 1, limit: 10, offset: 0, page: 1, pages: 1 });

      const result = await movieResource.getWithQuotes('movie-123');

      expect(result.movie).toEqual(mockMovie);
      expect(result.quotes.docs).toEqual(mockQuotes);
      expect(mockClient.get).toHaveBeenCalledTimes(2);
    });

    it('should pass quote filters', async () => {
      const mockMovie = { _id: 'movie-123', name: 'Test' };
      const mockQuotes = [{ _id: 'quote-1', dialog: 'Test quote' }];

      mockClient.get
        .mockResolvedValueOnce({ docs: [mockMovie], total: 1, limit: 1, offset: 0, page: 1, pages: 1 })
        .mockResolvedValueOnce({ docs: mockQuotes, total: 1, limit: 10, offset: 0, page: 1, pages: 1 });

      const quoteOptions = new FilterBuilder().limit(20).build();

      await movieResource.getWithQuotes('movie-123', quoteOptions);

      expect(mockClient.get).toHaveBeenLastCalledWith('/movie/movie-123/quote', expect.objectContaining({
        limit: 20,
      }));
    });
  });
});

describe('QuoteResource', () => {
  let mockClient: jest.Mocked<HttpClient>;
  let quoteResource: QuoteResource;

  beforeEach(() => {
    mockClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    } as any;

    quoteResource = new QuoteResource(mockClient);
  });

  it('should use /quote endpoint', async () => {
    const mockResponse = { docs: [], total: 0, limit: 10, offset: 0, page: 1, pages: 1 };
    mockClient.get.mockResolvedValue(mockResponse);

    await quoteResource.list();

    expect(mockClient.get).toHaveBeenCalledWith('/quote', undefined);
  });

  it('should inherit all base methods', async () => {
    const mockResponse = { docs: [{ _id: 'quote-123', dialog: 'Test' }], total: 1, limit: 1, offset: 0, page: 1, pages: 1 };
    mockClient.get.mockResolvedValue(mockResponse);

    const result = await quoteResource.get('quote-123');

    expect(result).toEqual({ _id: 'quote-123', dialog: 'Test' });
  });
});
