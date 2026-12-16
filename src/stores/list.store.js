import { defineStore } from 'pinia';
import api from '../services/api';

export const useListStore = defineStore('list', {
  state: () => ({
    lists: [],
    loading: false,
    creating: false,
    deleting: false,
  }),

  actions: {
    async getMyLists() {
      this.loading = true;

      try {
        const response = await api.get('/lists/me');
        this.lists = response.data;
        return response.data;
      } finally {
        this.loading = false;
      }
    },

    async createList(data) {
      this.creating = true;

      try {
        const response = await api.post('/lists', data);

        this.lists.unshift({
          ...response.data,
          items: [],
        });

        return response.data;
      } finally {
        this.creating = false;
      }
    },

    async updateList({ listId, data }) {
      const response = await api.patch(`/lists/${listId}`, data);

      this.lists = this.lists.map((list) =>
        list.id === listId ? { ...list, ...response.data } : list
      );

      return response.data;
    },

    async deleteList(listId) {
      this.deleting = true;

      try {
        await api.delete(`/lists/${listId}`);

        this.lists = this.lists.filter((list) => list.id !== listId);
      } finally {
        this.deleting = false;
      }
    },

    async addMediaToList({ listId, mediaId }) {
      const response = await api.post(`/lists/${listId}/items`, {
        mediaId,
      });

      await this.getMyLists();

      return response.data;
    },

    async removeMediaFromList({ listId, mediaId }) {
      const response = await api.delete(`/lists/${listId}/items/${mediaId}`);

      await this.getMyLists();

      return response.data;
    },
  },
});