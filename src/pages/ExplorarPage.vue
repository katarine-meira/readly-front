<template>
  <q-page class="animate-fade pb-10">
    <BackButton />
    <div class="mb-4">
      <h1 class="text-xl font-bold text-gray-900 tracking-tight">
        Explorar Conteúdo
      </h1>

      <p class="text-xs text-gray-500">
        Descubra sua próxima leitura ou filme favorito
      </p>
    </div>

    <div class="flex items-center gap-2 mb-4">
      <q-btn
        flat
        no-caps
        @click="changeMedia('all')"
        label="Tudo"
        class="px-4 py-1.5 rounded-xl text-xs font-bold transition-all border"
        :class="activeMedia === 'all'
          ? 'bg-indigo-600 border-indigo-600 text-white'
          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'"
      />

      <q-btn
        flat
        no-caps
        icon="auto_stories"
        label="Livros"
        @click="changeMedia('book')"
        class="px-4 py-1.5 rounded-xl text-xs font-bold transition-all border"
        :class="activeMedia === 'book'
          ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'"
      />

      <q-btn
        flat
        no-caps
        icon="movie"
        label="Filmes"
        @click="changeMedia('movie')"
        class="px-4 py-1.5 rounded-xl text-xs font-bold transition-all border"
        :class="activeMedia === 'movie'
          ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'"
      />
    </div>

    <div class="flex flex-col sm:flex-row items-center gap-3 mb-6 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm">
      <div class="w-full flex-1">
        <q-input
          v-model="searchQuery"
          placeholder="Buscar por título, autor, diretor..."
          outlined
          dense
          bg-color="grey-1"
          class="rounded-xl overflow-hidden text-sm custom-search-bar"
          @keyup.enter="searchItems"
        >
          <template #prepend>
            <q-icon name="search" size="20px" class="text-gray-400 pl-1" />
          </template>
        </q-input>
      </div>

      <div class="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
        <q-select
          v-model="selectedGenre"
          :options="genres"
          dense
          outlined
          class="min-w-[130px] custom-select"
        />

        <q-select
          v-model="selectedSort"
          :options="sortOptions"
          dense
          outlined
          class="min-w-[140px] custom-select"
        />

        <q-btn
          unelevated
          no-caps
          icon="search"
          label="Buscar"
          color="indigo-7"
          class="rounded-xl px-4 text-xs font-bold"
          :loading="exploreStore.loading"
          @click="searchItems"
        />
      </div>
    </div>

    <div
      v-if="exploreStore.loading"
      class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      <div
        v-for="n in 8"
        :key="n"
        class="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm"
      >
        <q-skeleton height="260px" square />

        <div class="p-3.5">
          <q-skeleton type="text" width="90%" />
          <q-skeleton type="text" width="60%" />
          <q-skeleton type="text" width="70%" />
        </div>
      </div>
    </div>

    <div
      v-else-if="!hasSearched"
      class="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm"
    >
      <q-icon name="explore" size="42px" class="text-gray-300 mb-2" />

      <p class="text-sm font-semibold text-gray-700">
        Busque por livros ou filmes
      </p>

      <p class="text-xs text-gray-500 mt-1">
        Digite um título, autor ou termo para começar.
      </p>
    </div>

    <div
      v-else-if="filteredItems.length === 0"
      class="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm"
    >
      <q-icon name="search_off" size="42px" class="text-gray-300 mb-2" />

      <p class="text-sm font-semibold text-gray-700">
        Nenhum resultado encontrado.
      </p>

      <p class="text-xs text-gray-500 mt-1">
        Tente buscar por outro nome.
      </p>
    </div>

    <div
      v-else
      class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      <div
        v-for="item in filteredItems"
        :key="item.id"
        class="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col h-full relative group"
        @click="goToDetails(item)"
      >
        <div
          class="absolute top-2 left-2 z-10 flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider shadow-sm border border-white"
          :class="item.type === 'book' ? 'bg-indigo-500 text-white' : 'bg-amber-500 text-white'"
        >
          <q-icon
            :name="item.type === 'book' ? 'auto_stories' : 'movie'"
            size="11px"
          />

          <span>
            {{ item.type === 'book' ? 'Livro' : 'Filme' }}
          </span>
        </div>

        <div class="relative w-full aspect-[3/4] bg-gray-100 overflow-hidden">
          <img
            :src="item.image"
            :alt="item.title"
            class="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            @error="handleImageError"
          />
        </div>

        <div class="p-3.5 flex flex-col flex-1 justify-between">
          <div>
            <h3 class="font-bold text-gray-900 text-sm leading-snug mb-0.5 line-clamp-2">
              {{ item.title }}
            </h3>

            <p class="text-xs text-gray-500 font-medium mb-2 truncate">
              {{ item.type === 'book' ? 'De ' + item.subtitle : item.subtitle }}
            </p>

            <div class="flex items-center gap-1 mb-3">
              <div class="flex text-amber-400 gap-0.5">
                <q-icon
                  name="star"
                  size="14px"
                  v-for="n in 5"
                  :key="n"
                />
              </div>

              <span class="text-[11px] font-semibold text-gray-400 ml-1">
                {{ item.rating }}
                <span class="text-gray-300 font-normal">
                  ({{ item.reviews }})
                </span>
              </span>
            </div>
          </div>

          <div class="flex flex-wrap gap-1 mt-auto">
            <span
              v-for="tag in item.tags"
              :key="tag"
              class="px-2 py-0.5 bg-gray-50 text-gray-500 text-[10px] font-bold rounded-md border border-gray-100"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import BackButton from '../components/BackButton.vue';
import { useExploreStore } from '../stores/explore.store';

const router = useRouter();
const $q = useQuasar();
const exploreStore = useExploreStore();

const searchQuery = ref('');
const activeMedia = ref('all');
const selectedGenre = ref('Todos os Gêneros');
const selectedSort = ref('Mais Populares');
const hasSearched = ref(false);

const genres = [
  'Todos os Gêneros',
  'Ficção',
  'Fantasia',
  'Mistério',
  'Sci-Fi',
  'Drama',
  'Ação',
  'Aventura',
  'Romance',
  'Thriller',
  'Terror',
];

const sortOptions = [
  'Mais Populares',
  'Melhor Avaliados',
  'Lançamentos',
];

const items = computed(() => exploreStore.items);

const filteredItems = computed(() => {
  let result = [...items.value];

  if (selectedGenre.value !== 'Todos os Gêneros') {
    result = result.filter((item) => {
      return item.genreLabels?.includes(selectedGenre.value)
        || item.tags?.includes(selectedGenre.value);
    });
  }

  if (selectedSort.value === 'Mais Populares') {
    result.sort((a, b) => {
      return (b.popularityNumber || 0) - (a.popularityNumber || 0);
    });
  }

  if (selectedSort.value === 'Melhor Avaliados') {
    result.sort((a, b) => {
      return (b.ratingNumber || 0) - (a.ratingNumber || 0);
    });
  }

  if (selectedSort.value === 'Lançamentos') {
    result.sort((a, b) => {
      return (b.releaseTimestamp || 0) - (a.releaseTimestamp || 0);
    });
  }

  return result;
});

const changeMedia = (type) => {
  activeMedia.value = type;

  if (searchQuery.value.trim()) {
    searchItems();
  }
};

const searchItems = async () => {
  const search = searchQuery.value.trim();

  if (!search) {
    exploreStore.clearItems();
    hasSearched.value = false;
    return;
  }

  try {
    hasSearched.value = true;

    await exploreStore.searchContent({
      search,
      type: activeMedia.value,
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao buscar conteúdos.',
    });
  }
};

const goToDetails = (item) => {
  if (!item.externalId) return;

  router.push({
    name: 'details-item',
    params: {
      type: item.type,
      externalId: item.externalId,
    },
  });
};

const handleImageError = (event) => {
  event.target.src = 'https://placehold.co/240x360/e5e7eb/6b7280?text=Sem+Capa';
};
</script>

<style scoped>
.animate-fade {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:deep(.custom-search-bar .q-field__control) {
  border-radius: 12px !important;
  background-color: #f9fafb !important;
  border: none !important;
}

:deep(.custom-search-bar .q-field__border) {
  border: none !important;
}

:deep(.custom-select .q-field__control) {
  border-radius: 12px !important;
  background-color: #ffffff !important;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>