<template>
  <aside class="flex flex-col gap-5 sticky top-20">
    <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <div class="flex items-center gap-2 font-bold text-base text-gray-900 mb-4">
        <q-icon name="trending_up" color="purple" size="20px" />

        <h2 class="text-lg font-bold">
          Em Alta esta Semana
        </h2>
      </div>

      <div class="flex flex-col gap-3.5">
        <div
          v-for="n in 3"
          :key="n"
          class="flex gap-3 items-center"
        >
          <span class="font-bold text-gray-300 text-sm w-4 text-center">
            #{{ n }}
          </span>

          <div class="flex-1 min-w-0">
            <div class="font-semibold text-xs text-gray-900 truncate">
              The Midnight Library
            </div>

            <div class="text-[11px] text-gray-500 truncate">
              Matt Haig
            </div>

            <div class="flex items-center gap-0.5 text-[11px] text-amber-500 font-bold mt-0.5">
              <q-icon name="star" size="12px" />
              4.2
            </div>
          </div>
        </div>
      </div>
    </div>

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
      />
    </div>
  </aside>
</template>

<script setup>
</script>