<template>
  <q-page class="animate-fade pb-10">
    <BackButton to="/MinhasListas" label="Voltar para Listas" />

    <div
      v-if="listStore.loading"
      class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm"
    >
      <q-skeleton type="text" width="60%" />
      <q-skeleton type="text" width="80%" />
      <q-skeleton type="text" width="40%" />

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
        <q-skeleton
          v-for="n in 4"
          :key="n"
          height="260px"
          class="rounded-2xl"
        />
      </div>
    </div>

    <div
      v-else-if="!currentList"
      class="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm text-center"
    >
      <q-icon name="format_list_bulleted" size="44px" class="text-gray-300 mb-3" />

      <h2 class="text-lg font-bold text-gray-900">
        Lista não encontrada
      </h2>

      <p class="text-sm text-gray-500 mt-1">
        Essa lista não existe ou você não tem acesso a ela.
      </p>
    </div>

    <template v-else>
      <div class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-6">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div class="space-y-2 flex-1">
            <div class="flex items-center flex-wrap gap-2">
              <h1 class="text-2xl font-bold text-gray-900 leading-tight">
                {{ currentList.name }}
              </h1>

              <div
                class="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                :class="currentList.visibility === 'PUBLIC'
                  ? 'bg-indigo-50 border-indigo-100 text-indigo-600'
                  : 'bg-gray-50 border-gray-200 text-gray-500'"
              >
                <q-icon
                  :name="currentList.visibility === 'PUBLIC' ? 'public' : 'lock'"
                  size="12px"
                />

                <span>
                  {{ currentList.visibility === 'PUBLIC' ? 'Pública' : 'Privada' }}
                </span>
              </div>
            </div>

            <p class="text-sm text-gray-600 max-w-2xl leading-relaxed">
              {{ currentList.description || getListDescription(currentList) }}
            </p>

            <div class="flex items-center flex-wrap gap-x-4 gap-y-2 pt-2 border-t border-gray-50 mt-4">
              <div class="flex items-center gap-2">
                <q-avatar size="24px" color="indigo-1" text-color="indigo-7" class="border border-indigo-100 text-[10px] font-bold">
                  <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="Avatar" />
                  <span v-else>{{ (authStore.user?.name || 'V').charAt(0).toUpperCase() }}</span>
                </q-avatar>

                <span class="text-xs text-gray-500">
                  Criada por
                  <span class="text-gray-800 font-semibold">
                    você
                  </span>
                </span>
              </div>

              <div class="text-xs text-gray-400 font-medium flex items-center gap-1">
                <q-icon name="collections_bookmark" size="14px" />

                <span>
                  {{ currentList.items?.length || 0 }} itens nesta lista
                </span>
              </div>
            </div>
          </div>

          <div class="flex gap-2 shrink-0">
            <q-btn
              unelevated
              no-caps
              color="indigo-7"
              icon="explore"
              label="Explorar livros e filmes"
              class="rounded-xl px-4 text-xs font-semibold"
              @click="router.push('/explorar')"
            />
          </div>
        </div>
      </div>

      <div
        v-if="!currentList.items?.length"
        class="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm"
      >
        <q-icon name="inventory_2" size="42px" class="text-gray-300 mb-2" />

        <p class="text-sm font-semibold text-gray-700">
          Esta lista ainda está vazia
        </p>

        <p class="text-xs text-gray-500 mt-1 mb-4">
          Adicione livros ou filmes pela página de detalhes.
        </p>

        <q-btn
          unelevated
          no-caps
          color="indigo-7"
          icon="explore"
          label="Explorar livros e filmes"
          class="rounded-xl px-4 text-xs font-semibold"
          @click="router.push('/explorar')"
        />
      </div>

      <div
        v-else
        class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div
          v-for="item in currentList.items"
          :key="item.id"
          class="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col h-full"
          @click="goToMediaDetails(item.media)"
        >
          <div class="relative w-full aspect-[3/4] bg-gray-100 overflow-hidden">
            <span
              class="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider shadow-sm text-white"
              :class="item.media?.type === 'BOOK' ? 'bg-indigo-600' : 'bg-amber-500'"
            >
              {{ item.media?.type === 'BOOK' ? 'Livro' : 'Filme' }}
            </span>

            <q-btn
              flat
              round
              dense
              icon="close"
              class="absolute top-2 right-2 z-10 bg-white/90 text-gray-500 hover:text-red-500 shadow-sm"
              size="sm"
              :loading="removingMediaId === item.media?.id"
              @click.stop="removeItem(item.media)"
            >
              <q-tooltip>
                Remover da lista
              </q-tooltip>
            </q-btn>

            <img
              :src="getMediaImage(item.media)"
              :alt="item.media?.title"
              class="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              @error="handleImageError"
            />
          </div>

          <div class="p-3.5 flex flex-col flex-1 justify-between">
            <div>
              <h3 class="font-bold text-gray-900 text-sm leading-snug mb-0.5 line-clamp-2">
                {{ item.media?.title || 'Sem título' }}
              </h3>

              <p class="text-xs text-gray-500 font-medium mb-2 truncate">
                {{ getMediaSubtitle(item.media) }}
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
                  0.0
                  <span class="text-gray-300 font-normal">
                    (0)
                  </span>
                </span>
              </div>
            </div>

            <div class="flex flex-wrap gap-1 mt-auto">
              <span
                v-for="tag in getMediaTags(item.media)"
                :key="tag"
                class="px-2 py-0.5 bg-gray-50 text-gray-500 text-[10px] font-bold rounded-md border border-gray-100"
              >
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import BackButton from '../components/BackButton.vue';
import { useAuthStore } from '../stores/auth.store';
import { useListStore } from '../stores/list.store';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();
const authStore = useAuthStore();
const listStore = useListStore();

const removingMediaId = ref(null);

const PLACEHOLDER_IMAGE = 'https://placehold.co/240x360/e5e7eb/6b7280?text=Sem+Capa';
const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500';

onMounted(() => {
  loadLists();
});

watch(
  () => route.params.listId,
  () => {
    loadLists();
  }
);

const loadLists = async () => {
  await listStore.getMyLists();
};

const currentList = computed(() => {
  return listStore.lists.find((list) => list.id === route.params.listId);
});

const getListDescription = (list) => {
  if (list.visibility === 'PRIVATE') {
    return 'Lista privada criada por você.';
  }

  return 'Lista pública criada por você.';
};

const getMediaImage = (media) => {
  if (!media?.posterPath) {
    return PLACEHOLDER_IMAGE;
  }

  if (media.type === 'MOVIE' && media.posterPath.startsWith('/')) {
    return `${TMDB_IMAGE_URL}${media.posterPath}`;
  }

  return media.posterPath.replace('http://', 'https://');
};

const getMediaSubtitle = (media) => {
  if (media?.type === 'BOOK') {
    const authors = media.bookDetails?.authors;

    return authors?.length ? authors.join(', ') : 'Livro';
  }

  if (media?.type === 'MOVIE') {
    return 'Filme';
  }

  return 'Mídia';
};

const getMediaTags = (media) => {
  const tags = [];

  if (media?.type === 'BOOK') {
    tags.push('Livro');

    if (media.bookDetails?.pageCount) {
      tags.push(`${media.bookDetails.pageCount} pág.`);
    }
  }

  if (media?.type === 'MOVIE') {
    tags.push('Filme');

    if (media.releaseDate) {
      tags.push(new Date(media.releaseDate).getFullYear());
    }
  }

  return tags;
};

const goToMediaDetails = (media) => {
  if (!media) return;

  if (media.type === 'BOOK' && media.bookDetails?.googleBooksId) {
    router.push({
      name: 'details-item',
      params: {
        type: 'book',
        externalId: media.bookDetails.googleBooksId,
      },
    });

    return;
  }

  if (media.type === 'MOVIE' && media.movieDetails?.tmdbId) {
    router.push({
      name: 'details-item',
      params: {
        type: 'movie',
        externalId: media.movieDetails.tmdbId,
      },
    });
  }
};

const removeItem = async (media) => {
  if (!currentList.value?.id || !media?.id) return;

  removingMediaId.value = media.id;

  try {
    await listStore.removeMediaFromList({
      listId: currentList.value.id,
      mediaId: media.id,
    });

    $q.notify({
      type: 'positive',
      message: 'Item removido da lista.',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao remover item da lista.',
    });
  } finally {
    removingMediaId.value = null;
  }
};

const handleImageError = (event) => {
  event.target.src = PLACEHOLDER_IMAGE;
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

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>