import { defineStore } from 'pinia';
import api from '../services/api';

const PLACEHOLDER_IMAGE = 'https://placehold.co/240x360/e5e7eb/6b7280?text=Sem+Capa';
const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500';

const tmdbGenreMap = {
  28: 'Ação',
  12: 'Aventura',
  16: 'Animação',
  35: 'Comédia',
  80: 'Mistério',
  99: 'Documentário',
  18: 'Drama',
  10751: 'Família',
  14: 'Fantasia',
  36: 'História',
  27: 'Terror',
  10402: 'Música',
  9648: 'Mistério',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV',
  53: 'Thriller',
  10752: 'Guerra',
  37: 'Faroeste',
};

export const useExploreStore = defineStore('explore', {
  state: () => ({
    items: [],
    loading: false,
  }),

  actions: {
    async searchContent({ search, type = 'all' }) {
      this.loading = true;

      try {
        const query = search?.trim();

        if (!query) {
          this.items = [];
          return [];
        }

        const requests = [];

        if (type === 'all' || type === 'book') {
          requests.push(
            api.get('/books', {
              params: {
                search: query,
              },
            }).then((response) => ({
              type: 'book',
              data: response.data,
            }))
          );
        }

        if (type === 'all' || type === 'movie') {
          requests.push(
            api.get('/movies', {
              params: {
                search: query,
              },
            }).then((response) => ({
              type: 'movie',
              data: response.data,
            }))
          );
        }

        const responses = await Promise.allSettled(requests);

        const normalizedItems = responses.flatMap((result) => {
          if (result.status === 'rejected') {
            console.log(
              'Erro em uma das buscas:',
              result.reason.response?.data || result.reason.message
            );

            return [];
          }

          const response = result.value;

          if (response.type === 'book') {
            return normalizeBooks(response.data);
          }

          return normalizeMovies(response.data);
        });

        this.items = normalizedItems;
        return normalizedItems;
      } finally {
        this.loading = false;
      }
    },

    clearItems() {
      this.items = [];
    },
  },
});

const normalizeBooks = (data) => {
  const books = Array.isArray(data) ? data : data.books || data.items || [];

  return books.map((book) => {
    const volumeInfo = book.volumeInfo || {};

    const googleBooksId = book.googleBooksId || book.id;
    const title = book.title || volumeInfo.title || 'Livro sem título';
    const authors = book.authors || volumeInfo.authors || [];
    const categories = book.categories || volumeInfo.categories || [];

    const image =
      book.cover ||
      book.thumbnail ||
      book.posterPath ||
      volumeInfo.imageLinks?.thumbnail ||
      volumeInfo.imageLinks?.smallThumbnail ||
      null;

    const ratingNumber = Number(book.averageRating || volumeInfo.averageRating || 0);
    const reviewsNumber = Number(book.ratingsCount || volumeInfo.ratingsCount || 0);

    const publishedDate =
      book.publishedDate ||
      volumeInfo.publishedDate ||
      null;

    return {
      id: `book-${googleBooksId}`,
      type: 'book',
      externalId: googleBooksId,
      title,
      subtitle: authors.length ? authors.join(', ') : 'Autor desconhecido',
      image: image ? image.replace('http://', 'https://') : PLACEHOLDER_IMAGE,
      rating: ratingNumber ? ratingNumber.toFixed(1) : '0.0',
      ratingNumber,
      reviews: reviewsNumber,
      reviewsNumber,
      popularityNumber: reviewsNumber,
      releaseDate: publishedDate,
      releaseTimestamp: getDateTimestamp(publishedDate),
      genreLabels: getBookGenreLabels(categories),
      tags: getBookTags(book, volumeInfo, categories),
    };
  });
};

const normalizeMovies = (data) => {
  const movies = Array.isArray(data) ? data : data.movies || data.results || [];

  return movies.map((movie) => {
    const tmdbId = movie.tmdbId || movie.id;
    const posterPath = movie.posterPath || movie.poster_path;

    const ratingNumber = Number(movie.vote_average || movie.rating || 0);
    const reviewsNumber = Number(movie.vote_count || movie.reviews || 0);
    const popularityNumber = Number(movie.popularity || reviewsNumber || 0);

    const releaseDate =
      movie.releaseDate ||
      movie.release_date ||
      null;

    const genreLabels = getMovieGenreLabels(movie);

    return {
      id: `movie-${tmdbId}`,
      type: 'movie',
      externalId: tmdbId,
      title: movie.title || movie.name || 'Filme sem título',
      subtitle: getMovieYear(movie),
      image: getMovieImage(posterPath),
      rating: ratingNumber ? ratingNumber.toFixed(1) : '0.0',
      ratingNumber,
      reviews: reviewsNumber,
      reviewsNumber,
      popularityNumber,
      releaseDate,
      releaseTimestamp: getDateTimestamp(releaseDate),
      genreLabels,
      tags: getMovieTags(movie, genreLabels),
    };
  });
};

const getBookGenreLabels = (categories) => {
  const text = categories.join(' ').toLowerCase();
  const genres = ['Livro'];

  if (text.includes('fiction')) genres.push('Ficção');
  if (text.includes('fantasy')) genres.push('Fantasia');
  if (text.includes('mystery')) genres.push('Mistério');
  if (text.includes('science fiction') || text.includes('sci-fi')) genres.push('Sci-Fi');
  if (text.includes('drama')) genres.push('Drama');
  if (text.includes('action')) genres.push('Ação');
  if (text.includes('adventure')) genres.push('Aventura');
  if (text.includes('romance')) genres.push('Romance');
  if (text.includes('thriller')) genres.push('Thriller');
  if (text.includes('horror')) genres.push('Terror');

  return [...new Set(genres)];
};

const getMovieGenreLabels = (movie) => {
  if (movie.genres?.length) {
    return movie.genres.map((genre) => genre.name || genre).filter(Boolean);
  }

  if (movie.genre_ids?.length) {
    return movie.genre_ids
      .map((genreId) => tmdbGenreMap[genreId])
      .filter(Boolean);
  }

  return ['Filme'];
};

const getBookTags = (book, volumeInfo, categories) => {
  const tags = ['Livro'];

  const pageCount = book.pageCount || volumeInfo.pageCount;

  if (categories?.[0]) {
    tags.push(categories[0].split('/')[0]);
  }

  if (pageCount) {
    tags.push(`${pageCount} pág.`);
  }

  return tags.slice(0, 3);
};

const getMovieTags = (movie, genreLabels) => {
  const tags = ['Filme'];

  if (genreLabels?.[0] && genreLabels[0] !== 'Filme') {
    tags.push(genreLabels[0]);
  }

  const year = getMovieYear(movie);

  if (year !== 'Filme') {
    tags.push(year);
  }

  return tags.slice(0, 3);
};

const getMovieYear = (movie) => {
  const date = movie.releaseDate || movie.release_date;

  if (!date) return 'Filme';

  const year = new Date(date).getFullYear();

  return Number.isNaN(year) ? 'Filme' : String(year);
};

const getMovieImage = (posterPath) => {
  if (!posterPath) {
    return PLACEHOLDER_IMAGE;
  }

  if (posterPath.startsWith('/')) {
    return `${TMDB_IMAGE_URL}${posterPath}`;
  }

  return posterPath.replace('http://', 'https://');
};

const getDateTimestamp = (date) => {
  if (!date) return 0;

  const timestamp = new Date(date).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
};