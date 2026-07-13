import { defineStore } from 'pinia';
import api from '../services/api';

export const useMediaUserStore = defineStore('mediaUser', {
  state: () => ({
    wantToRead: [],
    reading: [],
    read: [],
    favorites: [],
    loading: false,
  }),

  actions: {
    async getWantToReadOrWatch() {
      this.loading = true;

      try {
        const [books, movies] = await Promise.all([
          api.get('/media-user/me', {
            params: {
              type: 'BOOK',
              status: 'WANT_TO_READ',
            },
          }),

          api.get('/media-user/me', {
            params: {
              type: 'MOVIE',
              status: 'WATCHLIST',
            },
          }),
        ]);

        this.wantToRead = [
          ...books.data,
          ...movies.data,
        ];

        return this.wantToRead;
      } finally {
        this.loading = false;
      }
    },

    async getReadingBooks() {
      this.loading = true;

      try {
        const response = await api.get('/media-user/me', {
          params: {
            type: 'BOOK',
            status: 'READING',
          },
        });

        this.reading = response.data;
        return response.data;
      } finally {
        this.loading = false;
      }
    },

    async getReadBooks() {
      this.loading = true;

      try {
        const response = await api.get('/media-user/me', {
          params: {
            type: 'BOOK',
            status: 'READ',
          },
        });

        this.read = response.data;
        return response.data;
      } finally {
        this.loading = false;
      }
    },

    async getFavoriteBooks() {
      this.loading = true;

      try {
        const response = await api.get('/media-user/me', {
          params: {
            type: 'BOOK',
            status: 'FAVORITE',
          },
        });

        this.favorites = response.data;
        return response.data;
      } finally {
        this.loading = false;
      }
    },

    async getCompletedMedia() {
      this.loading = true;

      try {
        const [books, movies] = await Promise.all([
          api.get('/media-user/me', {
            params: {
              type: 'BOOK',
              status: 'READ',
            },
          }),

          api.get('/media-user/me', {
            params: {
              type: 'MOVIE',
              status: 'WATCHED',
            },
          }),
        ]);

        this.read = [
          ...books.data,
          ...movies.data,
        ];

        return this.read;
      } finally {
        this.loading = false;
      }
    },

    async getFavoriteMedia() {
      this.loading = true;

      try {
        const [books, movies] = await Promise.all([
          api.get('/media-user/me', {
            params: {
              type: 'BOOK',
              status: 'FAVORITE',
            },
          }),

          api.get('/media-user/me', {
            params: {
              type: 'MOVIE',
              status: 'FAVORITE',
            },
          }),
        ]);

        this.favorites = [
          ...books.data,
          ...movies.data,
        ];

        return this.favorites;
      } finally {
        this.loading = false;
      }
    },
  },
});