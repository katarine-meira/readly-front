<template>
  <q-page class="animate-fade pb-10">
    <BackButton />
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 class="text-xl font-bold text-gray-900 tracking-tight">
          Minhas Listas
        </h1>

        <p class="text-xs text-gray-500">
          Organize seus livros e filmes em coleções personalizadas
        </p>
      </div>
      <q-btn
        no-caps
        unelevated
        color="indigo-7"
        icon="add"
        label="Criar Nova Lista"
        class="rounded-xl px-4 py-2 font-semibold text-sm shadow-sm hover:bg-indigo-8 transition-colors"
        :loading="listStore.creating"
        @click="showModal = true"
      />
    </div>

    <div
      v-if="listStore.loading"
      class="space-y-4"
    >
      <div
        v-for="n in 2"
        :key="n"
        class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm"
      >
        <q-skeleton type="text" width="50%" />
        <q-skeleton type="text" width="70%" />

        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 my-5">
          <q-skeleton
            v-for="i in 5"
            :key="i"
            height="130px"
            class="rounded-xl"
          />
        </div>
      </div>
    </div>

    <div
      v-else-if="lists.length === 0"
      class="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm"
    >
      <q-icon name="format_list_bulleted" size="42px" class="text-gray-300 mb-2" />

      <p class="text-sm font-semibold text-gray-700">
        Você ainda não criou nenhuma lista
      </p>

      <p class="text-xs text-gray-500 mt-1">
        Crie listas para organizar seus livros e filmes favoritos.
      </p>
    </div>

    <div
      v-else
      class="space-y-4"
    >
      <div
        v-for="list in lists"
        :key="list.id"
        class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow duration-300"
      >
        <div class="mb-4">
          <div class="flex items-start justify-between gap-3 mb-1">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <h2 class="text-lg font-bold text-gray-900 hover:text-indigo-700 cursor-pointer transition-colors truncate">
                  {{ list.name }}
                </h2>

                <q-icon
                  :name="list.visibility === 'PUBLIC' ? 'public' : 'lock'"
                  size="16px"
                  class="text-gray-400 shrink-0"
                />
              </div>

              <p class="text-sm text-gray-500 mt-1">
                {{ list.description || getListDescription(list) }}
              </p>
            </div>

            <div class="flex items-center gap-1 shrink-0">
              <q-btn
                flat
                round
                dense
                icon="edit"
                class="w-8 h-8 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50/70 border border-transparent hover:border-indigo-100 shrink-0 transition-all cursor-pointer"
                @click="openEditModal(list)"
              >
                <q-tooltip class="bg-gray-900 text-white text-[10px] rounded-lg">
                  Editar lista
                </q-tooltip>
              </q-btn>

              <q-btn
                flat
                round
                dense
                icon="delete_outline"
                class="w-8 h-8 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50/70 border border-transparent hover:border-red-100 shrink-0 transition-all cursor-pointer"
                :loading="listStore.deleting && selectedList?.id === list.id"
                @click="openDeleteModal(list)"
              >
                <q-tooltip class="bg-gray-900 text-white text-[10px] rounded-lg">
                  Excluir lista
                </q-tooltip>
              </q-btn>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <q-avatar size="20px" color="indigo-1" text-color="indigo-7" class="text-[10px] font-bold">
              <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="Avatar" />
              <span v-else>{{ (authStore.user?.name || 'V').charAt(0).toUpperCase() }}</span>
            </q-avatar>

            <span class="text-xs text-gray-600">
              criada por
              <span class="text-gray-800 font-semibold">
                você
              </span>
            </span>
          </div>
        </div>

        <div
          v-if="list.items?.length"
          class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 my-5"
        >
          <div
            v-for="item in list.items.slice(0, 5)"
            :key="item.id"
            class="flex flex-col group cursor-pointer"
            @click="goToMediaDetails(item.media)"
          >
            <div class="w-full aspect-[3/4] bg-gray-50 border border-gray-100 rounded-xl overflow-hidden mb-1.5 relative shadow-sm">
              <img
                :src="getMediaImage(item.media)"
                :alt="item.media?.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                @error="handleImageError"
              />
            </div>

            <h3 class="text-[11px] font-bold text-gray-900 leading-snug line-clamp-2 mb-0.5">
              {{ item.media?.title || 'Sem título' }}
            </h3>

            <p class="text-[10px] text-gray-400 font-medium truncate">
              {{ getMediaSubtitle(item.media) }}
            </p>
          </div>
        </div>

        <div
          v-else
          class="my-5 bg-gray-50 border border-dashed border-gray-200 rounded-xl p-5 text-center"
        >
          <p class="text-xs text-gray-500">
            Esta lista ainda não tem itens.
          </p>
        </div>

        <div class="flex items-center justify-between border-t border-gray-50 pt-3 mt-2">
          <q-btn
            flat
            no-caps
            dense
            label="Ver Lista Completa"
            class="text-xs font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200/60 transition-colors"
            @click="router.push({ name: 'list-details', params: { listId: list.id } })"
          />

          <span class="text-xs font-medium text-gray-400">
            {{ list.items?.length || 0 }} itens
          </span>
        </div>
      </div>
    </div>

    <div
      v-if="lists.length > 0"
      class="mt-8 bg-white border border-gray-100 rounded-2xl p-8 shadow-sm flex flex-col items-center text-center justify-center min-h-[220px]"
    >
      <h2 class="text-lg font-bold text-gray-900 mb-1">
        Crie Sua Própria Lista
      </h2>

      <p class="text-sm text-gray-500 max-w-sm mb-5 leading-relaxed">
        Organize seus livros e filmes favoritos em listas personalizadas.
      </p>

      <q-btn
        no-caps
        unelevated
        color="indigo-7"
        icon="add"
        label="Começar"
        class="rounded-xl px-5 py-2 font-semibold text-sm transition-all duration-200 hover:bg-indigo-8"
        @click="showModal = true"
      />
    </div>

    <ModalCriarLista
      v-model="showModal"
      :initial-data="editingList"
      @save="salvarNovaLista"
    />

    <ModalConfirmacao
      v-model="showDeleteModal"
      title="Excluir esta lista?"
      :message="`A coleção &quot;${selectedList?.name || ''}&quot; e todo o seu progresso nela serão removidos permanentemente.`"
      confirm-label="Sim, Excluir"
      :loading="listStore.deleting"
      @confirm="deleteSelectedList"
    />
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import BackButton from '../components/BackButton.vue';
import ModalCriarLista from '../components/ModalCriarLista.vue';
import ModalConfirmacao from '../components/ModalConfirmacao.vue';
import { useAuthStore } from '../stores/auth.store';
import { useListStore } from '../stores/list.store';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();
const authStore = useAuthStore();
const listStore = useListStore();

const showDeleteModal = ref(false);
const selectedList = ref(null);
const editingList = ref(null);

const showModal = ref(false);

watch(showModal, (open) => {
  if (!open) {
    editingList.value = null;
  }
});

const openEditModal = (list) => {
  editingList.value = list;
  showModal.value = true;
};

const PLACEHOLDER_IMAGE = 'https://placehold.co/160x240/e5e7eb/6b7280?text=Sem+Capa';
const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500';

onMounted(() => {
  listStore.getMyLists();

  if (route.query.criar === '1') {
    showModal.value = true;
  }
});

const lists = computed(() => listStore.lists);

const salvarNovaLista = async (dadosDaLista) => {
  try {
    if (editingList.value) {
      await listStore.updateList({
        listId: editingList.value.id,
        data: dadosDaLista,
      });

      $q.notify({
        type: 'positive',
        message: 'Lista atualizada com sucesso!',
      });
    } else {
      await listStore.createList(dadosDaLista);

      $q.notify({
        type: 'positive',
        message: 'Lista criada com sucesso!',
      });
    }

    showModal.value = false;
    editingList.value = null;
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao salvar lista.',
    });
  }
};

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

const handleImageError = (event) => {
  event.target.src = PLACEHOLDER_IMAGE;
};

const openDeleteModal = (list) => {
  selectedList.value = list;
  showDeleteModal.value = true;
};

const closeDeleteModal = () => {
  selectedList.value = null;
  showDeleteModal.value = false;
};

const deleteSelectedList = async () => {
  if (!selectedList.value?.id) return;

  try {
    await listStore.deleteList(selectedList.value.id);

    $q.notify({
      type: 'positive',
      message: 'Lista excluída com sucesso!',
    });

    closeDeleteModal();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao excluir lista.',
    });
  }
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