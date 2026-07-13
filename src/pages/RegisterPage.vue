<template>
  <q-page class="min-h-screen flex items-center justify-center bg-gray-50 p-4">
    <div class="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">
          Criar conta
        </h1>

        <p class="text-sm text-gray-500 mt-1">
          Cadastre-se para começar.
        </p>
      </div>

      <q-form @submit="handleRegister" class="flex flex-col gap-4">
        <q-input
          v-model="form.name"
          label="Nome"
          outlined
          dense
        />

        <q-input
          v-model="form.email"
          label="Email"
          type="email"
          outlined
          dense
        />

        <q-input
          v-model="form.password"
          label="Senha"
          type="password"
          outlined
          dense
        />

        <q-btn
          type="submit"
          label="Cadastrar"
          no-caps
          unelevated
          color="purple"
          class="h-10 rounded-lg"
          :loading="authStore.loading"
        />
      </q-form>

      <p class="text-sm text-gray-500 text-center mt-6">
        Já tem conta?
        <router-link to="/login" class="text-purple-600 font-semibold">
          Entrar
        </router-link>
      </p>
    </div>
  </q-page>
</template>

<script setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { useAuthStore } from '../stores/auth.store';

const router = useRouter();
const $q = useQuasar();
const authStore = useAuthStore();

const form = reactive({
  name: '',
  email: '',
  password: '',
});

const handleRegister = async () => {
  try {
    await authStore.register(form);

    $q.notify({
      type: 'positive',
      message: 'Cadastro realizado com sucesso!',
    });

    router.push('/login');
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao cadastrar',
    });
  }
};
</script>