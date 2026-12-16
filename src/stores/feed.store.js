import { defineStore } from 'pinia';
import api from '../services/api';

const PAGE_LIMIT = 15;

export const useFeedStore = defineStore('feed', {
  state: () => ({
    activities: [],
    mode: 'foryou',
    hasMore: false,
    loading: false,
    loadingMore: false,
  }),

  actions: {
    async getFeed({ mode, reset = true } = {}) {
      if (mode) {
        this.mode = mode;
      }

      if (reset) {
        this.loading = true;
        this.activities = [];
      } else {
        this.loadingMore = true;
      }

      try {
        const offset = reset ? 0 : this.activities.length;
        const response = await api.get('/feed', {
          params: {
            mode: this.mode,
            offset,
            limit: PAGE_LIMIT,
          },
        });

        const { items = [], hasMore = false } = response.data || {};
        this.activities = reset ? items : [...this.activities, ...items];
        this.hasMore = hasMore;

        return response.data;
      } finally {
        this.loading = false;
        this.loadingMore = false;
      }
    },

    async loadMore() {
      if (this.loadingMore || !this.hasMore) return;
      return this.getFeed({ mode: this.mode, reset: false });
    },
  },
});
