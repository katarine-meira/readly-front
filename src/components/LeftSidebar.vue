<template>
  <aside class="flex flex-col gap-5 sticky top-20">
    <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <h2 class="text-base font-bold text-gray-900 mb-3 px-2">
        Minhas Estantes
      </h2>

      <nav class="flex flex-col gap-0.5">
        <q-btn
          flat
          no-caps
          align="left"
          icon="star_border"
          label="Quero Ler / Assistir"
          class="w-full text-gray-700 hover:bg-gray-50 text-sm rounded-lg"
          @click="router.push('/QueroLer')"
        />

        <q-btn
          flat
          no-caps
          align="left"
          icon="menu_book"
          label="Lendo"
          class="w-full text-gray-700 hover:bg-gray-50 text-sm rounded-lg"
          @click="router.push('/Lendo')"
        />

        <q-btn
          flat
          no-caps
          align="left"
          icon="check_circle_outline"
          label="Concluídos"
          class="w-full text-gray-700 hover:bg-gray-50 text-sm rounded-lg"
          @click="router.push('/Concluido')"
        />

        <q-btn
          flat
          no-caps
          align="left"
          icon="bookmark_add"
          label="Favoritos"
          class="w-full text-gray-700 hover:bg-gray-50 text-sm rounded-lg"
          @click="router.push('/Favoritos')"
        />

        <q-btn
          flat
          no-caps
          align="left"
          icon="format_list_bulleted"
          label="Minhas Listas"
          class="w-full text-gray-700 hover:bg-gray-50 text-sm rounded-lg"
          @click="router.push('/MinhasListas')"
        />
      </nav>
    </div>

    <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <h2 class="text-base font-bold text-gray-900 mb-3 px-1">
        Desafio de Leitura 2026
      </h2>

      <div class="flex justify-between text-xs text-gray-500 mb-1.5 px-1">
        <span>Livros lidos</span>
        <span class="font-bold text-gray-800">12 / 50</span>
      </div>

      <q-linear-progress
        :value="12 / 50"
        color="purple"
        class="rounded-full h-2 mb-2"
      />

      <p class="text-xs text-gray-400 px-1">
        Você completou 24% da sua meta!
      </p>
    </div>
  </aside>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();
</script>