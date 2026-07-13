<template>
  <div v-if="horizontal" class="md:hidden mb-4">
    <div class="flex items-center gap-2 font-bold text-gray-900 mb-2 px-1">
      <q-icon name="trending_up" color="purple" size="18px" />
      <h2 class="text-sm font-bold">Em Alta esta Semana</h2>
    </div>

    <div class="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x snap-mandatory scrollbar-hide">
      <div
        v-for="n in 3"
        :key="n"
        class="flex-shrink-0 w-36 bg-white p-3 rounded-xl border border-gray-200 shadow-sm snap-start"
      >
        <span class="font-bold text-gray-300 text-xs">#{{ n }}</span>
        <div class="font-semibold text-xs text-gray-900 truncate mt-1">
          The Midnight Library
        </div>
        <div class="text-[11px] text-gray-500 truncate">Matt Haig</div>
        <div class="flex items-center gap-0.5 text-[11px] text-amber-500 font-bold mt-1">
          <q-icon name="star" size="12px" />
          4.2
        </div>
      </div>
    </div>
  </div>

  <div v-else class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
    <div class="flex items-center gap-2 font-bold text-base text-gray-900 mb-4">
      <q-icon name="trending_up" color="purple" size="20px" />
      <h2 class="text-lg font-bold">Em Alta esta Semana</h2>
    </div>

    <div class="flex flex-col gap-3.5">
      <div v-for="n in 3" :key="n" class="flex gap-3 items-center">
        <span class="font-bold text-gray-300 text-sm w-4 text-center">#{{ n }}</span>
        <div class="flex-1 min-w-0">
          <div class="font-semibold text-xs text-gray-900 truncate">The Midnight Library</div>
          <div class="text-[11px] text-gray-500 truncate">Matt Haig</div>
          <div class="flex items-center gap-0.5 text-[11px] text-amber-500 font-bold mt-0.5">
            <q-icon name="star" size="12px" />
            4.2
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  horizontal: { type: Boolean, default: false }
});
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
</style>