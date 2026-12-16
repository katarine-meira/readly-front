import { defineStore } from 'pinia';
import api from '../services/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    loading: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    async register(data) {
      this.loading = true;

      try {
        const response = await api.post('/users/register', data);

        this.user = response.data.user;
        this.token = response.data.token;

        localStorage.setItem('user', JSON.stringify(this.user));
        localStorage.setItem('token', this.token);

        return response.data;
      } finally {
        this.loading = false;
      }
    },

    async login(data) {
      this.loading = true;

      try {
        const response = await api.post('/users/login', data);

        this.user = response.data.user;
        this.token = response.data.token;

        localStorage.setItem('user', JSON.stringify(this.user));
        localStorage.setItem('token', this.token);

        return response.data;
      } finally {
        this.loading = false;
      }
    },

    async getMe() {
      const response = await api.get('/users/me');

      this.user = response.data;
      localStorage.setItem('user', JSON.stringify(this.user));

      return response.data;
    },

    async updateProfile(data) {
      try {
        const response = await api.patch('/users/me', data);
        this.user = response.data;
        localStorage.setItem('user', JSON.stringify(this.user));

        return response.data;
      } catch (error) {
        console.log('Dados enviados:', data)
        console.log('Erro do backend:', error.response?.data)
        throw error
      }
     
    },

    logout() {
      this.user = null;
      this.token = null;

      localStorage.removeItem('user');
      localStorage.removeItem('token');
    },
  },
});