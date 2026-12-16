<template>
  <div v-if="horizontal" class="md:hidden mb-4">
    <div class="flex items-center gap-2 font-bold text-gray-900 mb-2 px-1">
      <q-icon name="trending_up" color="purple" size="18px" />
      <h2 class="text-sm font-bold">Em Alta esta Semana</h2>
    </div>

    <div v-if="trendingItems.length === 0" class="text-xs text-gray-400 px-1">
      Nenhuma mídia em destaque ainda.
    </div>

    <div v-else class="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x snap-mandatory scrollbar-hide">
      <div
        v-for="(item, index) in trendingItems"
        :key="item.id"
        class="flex-shrink-0 w-36 bg-white p-3 rounded-xl border border-gray-200 shadow-sm snap-start cursor-pointer hover:border-purple-200 transition-colors"
        @click="goToDetails(item)"
      >
        <span class="font-bold text-gray-300 text-xs">#{{ index + 1 }}</span>
        <div class="font-semibold text-xs text-gray-900 truncate mt-1">
          {{ item.title }}
        </div>
        <div class="text-[11px] text-gray-500 truncate">{{ item.subtitle }}</div>
        <div class="flex items-center gap-0.5 text-[11px] text-amber-500 font-bold mt-1">
          <q-icon name="star" size="12px" />
          {{ item.averageRating.toFixed(1) }}
        </div>
      </div>
    </div>
  </div>

  <div v-else class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
    <div class="flex items-center gap-2 font-bold text-base text-gray-900 mb-4">
      <q-icon name="trending_up" color="purple" size="20px" />
      <h2 class="text-lg font-bold">Em Alta esta Semana</h2>
    </div>

    <div v-if="trendingItems.length === 0" class="text-xs text-gray-400">
      Nenhuma mídia em destaque ainda.
    </div>

    <div v-else class="flex flex-col gap-3.5">
      <div
        v-for="(item, index) in trendingItems"
        :key="item.id"
        class="flex gap-3 items-center cursor-pointer hover:bg-gray-50 rounded-lg p-1 -m-1 transition-colors"
        @click="goToDetails(item)"
      >
        <span class="font-bold text-gray-300 text-sm w-4 text-center">#{{ index + 1 }}</span>
        <div class="flex-1 min-w-0">
          <div class="font-semibold text-xs text-gray-900 truncate">{{ item.title }}</div>
          <div class="text-[11px] text-gray-500 truncate">{{ item.subtitle }}</div>
          <div class="flex items-center gap-0.5 text-[11px] text-amber-500 font-bold mt-0.5">
            <q-icon name="star" size="12px" />
            {{ item.averageRating.toFixed(1) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';

defineProps({
  horizontal: { type: Boolean, default: false },
});

const router = useRouter();
const trendingItems = ref([]);

onMounted(async () => {
  try {
    const response = await api.get('/media/trending');
    trendingItems.value = response.data || [];
  } catch {
    trendingItems.value = [];
  }
});

const goToDetails = (item) => {
  if (!item.externalId) return;

  router.push({
    name: 'details-item',
    params: {
      type: item.type === 'BOOK' ? 'book' : 'movie',
      externalId: item.externalId,
    },
  });
};
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
</style>
