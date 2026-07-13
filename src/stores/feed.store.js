import { defineStore } from 'pinia';
import api from '../services/api';

export const useFeedStore = defineStore('feed', {
  state: () => ({
    activities: [],
    loading: false,
  }),

  actions: {
    async getFeed() {
      this.loading = true;

      try {
        const response = await api.get('/feed');
        this.activities = response.data;
        return response.data;
      } finally {
        this.loading = false;
      }
    },
  },
});