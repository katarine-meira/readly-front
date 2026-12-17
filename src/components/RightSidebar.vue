<template>
  <aside class="flex flex-col gap-5 sticky top-20">
    <TrendingWidget />

    <div class="max-md:hidden bg-gradient-to-br from-purple-600 to-indigo-700 text-white p-5 rounded-xl shadow-md">
      <h3 class="text-base font-bold mb-1.5">
        Participe de um Clube
      </h3>

      <p class="text-xs opacity-90 mb-4 leading-relaxed">
        Conecte-se com leitores que compartilham seus interesses e descubra novos livros juntos.
      </p>

      <q-btn
        unelevated
        no-caps
        label="Explorar Clubes"
        class="w-full bg-white text-purple-700 font-bold rounded-lg text-sm h-10"
        @click="$router.push('/clubes')"
      />
    </div>
  </aside>
</template>

<script setup>
import TrendingWidget from './TrendingWidget.vue';
</script>
