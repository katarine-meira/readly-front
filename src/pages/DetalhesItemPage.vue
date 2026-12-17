<template>
  <q-page class="animate-fade pb-10">
    <BackButton />
    <div
      v-if="loading"
      class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm"
    >
      <div class="flex flex-col md:flex-row gap-6">
        <q-skeleton class="w-full md:w-56 h-72 rounded-2xl" />

        <div class="flex-1">
          <q-skeleton type="text" width="70%" />
          <q-skeleton type="text" width="40%" />
          <q-skeleton type="text" width="50%" class="mt-4" />
          <q-skeleton height="120px" class="mt-6 rounded-xl" />
        </div>
      </div>
    </div>

    <div
      v-else-if="!item"
      class="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm text-center"
    >
      <q-icon name="error_outline" size="42px" class="text-gray-300 mb-2" />

      <p class="text-sm font-semibold text-gray-700">
        Item não encontrado.
      </p>
    </div>

    <template v-else>
      <div class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-6">
        <div class="flex flex-col md:flex-row gap-6">
          <div class="w-full md:w-56 shrink-0 aspect-[3/4] bg-gray-50 border border-gray-100 rounded-2xl overflow-hidden shadow-sm relative">
            <span
              class="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider shadow-sm text-white"
              :class="item.kind === 'BOOK' ? 'bg-indigo-600' : 'bg-amber-500'"
            >
              {{ item.kind === 'BOOK' ? 'Livro' : 'Filme' }}
            </span>

            <img
              :src="item.image"
              :alt="item.title"
              class="w-full h-full object-cover"
              @error="handleImageError"
            />
          </div>

          <div class="flex-1 flex flex-col justify-between">
            <div>
              <h1 class="text-2xl font-bold text-gray-900 leading-tight mb-1">
                {{ item.title }}
              </h1>

              <p class="text-sm text-gray-500 font-medium mb-3">
                {{ item.creator }}
              </p>

              <div class="flex items-center gap-2 mb-4">
                <StarRating
                  :model-value="Number(item.rating)"
                  readonly
                  :size="18"
                />

                <span class="text-sm font-bold text-gray-900">
                  {{ item.rating }}
                </span>

                <span class="text-xs text-gray-400 font-medium">
                  ({{ item.reviewsCount }} avaliações)
                </span>
              </div>

              <div class="flex flex-wrap gap-1.5 mb-5">
                <span
                  v-for="tag in item.tags"
                  :key="tag"
                  class="px-2.5 py-0.5 bg-gray-50 text-gray-500 text-xs font-semibold rounded-md border border-gray-100"
                >
                  {{ tag }}
                </span>
              </div>

              <div class="flex flex-wrap gap-1 mb-6">
                <q-btn
                v-for="button in statusButtons"
                :key="button.status"
                no-caps
                :unelevated="hasStatus(button.status)"
                :outline="!hasStatus(button.status)"
                :color="hasStatus(button.status) ? 'indigo-7' : 'grey-4'"
                :text-color="hasStatus(button.status) ? 'white' : 'grey-8'"
                :icon="button.icon"
                :label="button.label"
                :loading="statusLoading === button.status"
                class="rounded-xl px-3 py-1.5 text-xs font-semibold transition-all"
                @click="addStatus(button.status)"
                />
                <q-btn
                  no-caps
                  :unelevated="hasStatus('FAVORITE')"
                  :outline="!hasStatus('FAVORITE')"
                  :color="hasStatus('FAVORITE') ? 'red-6' : 'grey-4'"
                  :text-color="hasStatus('FAVORITE') ? 'white' : 'grey-8'"
                  :icon="hasStatus('FAVORITE') ? 'favorite' : 'favorite_border'"
                  :loading="statusLoading === 'FAVORITE'"
                  class="rounded-xl text-xs font-semibold transition-all"
                  @click="toggleFavorite"
                />
                <q-btn
                  no-caps
                  outline
                  color="grey-4"
                  text-color="grey-8"
                  icon="playlist_add"
                  label="Adicionar à Lista"
                  class="rounded-xl text-xs font-semibold transition-all"
                  @click="showListModal = true"
                />
              </div>
            </div>

            <div class="grid grid-cols-3 bg-gray-50/60 border border-gray-100 rounded-xl p-3 text-center gap-2">
              <div>
                <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">
                  {{ item.kind === 'BOOK' ? 'Páginas' : 'Duração' }}
                </p>

                <p class="text-sm font-bold text-gray-800">
                  {{ item.mainInfo }}
                </p>
              </div>

              <div class="border-x border-gray-200/60">
                <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">
                  {{ item.kind === 'BOOK' ? 'Publicado' : 'Lançamento' }}
                </p>

                <p class="text-sm font-bold text-gray-800">
                  {{ item.year }}
                </p>
              </div>

              <div>
                <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">
                  Avaliações
                </p>

                <p class="text-sm font-bold text-gray-800">
                  {{ item.reviewsCount }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-5 border-t border-gray-50">
          <h3 class="text-sm font-bold text-gray-900 mb-2">
            {{ item.kind === 'BOOK' ? 'Sobre este livro' : 'Sobre este filme' }}
          </h3>

          <p class="text-sm text-gray-600 leading-relaxed max-w-3xl">
            {{ item.synopsis }}
          </p>
        </div>
      </div>

      <div class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-6 gap-3">
          <div class="flex items-center gap-2">
            <q-icon name="group" size="20px" class="text-gray-700" />

            <h2 class="text-base font-bold text-gray-900">
              Avaliações da Comunidade
            </h2>
          </div>

          <q-btn
            no-caps
            unelevated
            color="indigo-7"
            label="Escrever Avaliação"
            class="rounded-xl px-4 py-1.5 text-xs font-semibold shadow-sm hover:bg-indigo-8"
            @click="showReviewModal = true"
          />
        </div>

        <div
          v-if="reviews.length === 0"
          class="text-center py-8"
        >
          <q-icon name="rate_review" size="38px" class="text-gray-300 mb-2" />

          <p class="text-sm font-semibold text-gray-700">
            Ainda não há avaliações.
          </p>

          <p class="text-xs text-gray-500 mt-1">
            Seja a primeira pessoa a avaliar.
          </p>
        </div>

        <div
          v-else
          class="space-y-4 divide-y divide-gray-50"
        >
          <div
            v-for="review in reviews"
            :key="review.id"
            class="pt-4 first:pt-0 flex flex-col gap-2"
          >
            <div class="flex items-center justify-between gap-3">
              <div
                class="flex items-center gap-2.5 cursor-pointer hover:opacity-80"
                @click="goToUserProfile(review.userId)"
              >
                <q-avatar size="28px" color="indigo-1" text-color="indigo-7" class="border border-indigo-100 text-[11px] font-bold">
                  <img v-if="review.user.avatar" :src="review.user.avatar" :alt="review.user.name" />
                  <span v-else>{{ (review.user.name || 'U').charAt(0).toUpperCase() }}</span>
                </q-avatar>

                <div>
                  <h1 class="text-xs font-bold text-gray-800 leading-tight hover:underline m-0">
                    {{ review.user.name }}
                  </h1>

                  <p class="text-[10px] text-gray-400 font-medium">
                    {{ review.date }}
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <StarRating
                  :model-value="Number(review.rating)"
                  readonly
                  :size="14"
                />
                <span class="text-xs font-bold text-amber-600">
                  {{ Number(review.rating).toFixed(2).replace(/\.00$/, '.0').replace(/0$/, '') }}
                </span>

                <template v-if="review.userId === authStore.user?.id">
                  <q-btn
                    flat
                    dense
                    round
                    icon="edit"
                    size="xs"
                    class="text-gray-400 hover:text-indigo-600"
                    @click="openEditReview(review)"
                  />
                  <q-btn
                    flat
                    dense
                    round
                    icon="delete_outline"
                    size="xs"
                    class="text-gray-400 hover:text-red-500"
                    @click="openDeleteReviewConfirm(review.id)"
                  />
                </template>
              </div>
            </div>

            <p class="text-xs text-gray-600 leading-relaxed pl-9">
              {{ review.comment }}
            </p>

            <div class="pl-9 flex items-center gap-1 mt-1 text-[11px] text-gray-400 font-medium">
              <q-btn
                flat
                dense
                round
                :icon="review.likedByMe ? 'thumb_up' : 'thumb_up_off_alt'"
                size="xs"
                :class="review.likedByMe ? 'text-indigo-600' : 'hover:text-indigo-600'"
                @click="toggleReviewLike(review)"
              />

              <span>{{ review.likes }} pessoas acharam útil</span>
            </div>
          </div>
        </div>
      </div>

      <ModalEscreverAvaliacao
        v-model="showReviewModal"
        :item-data="item"
        :initial-review="editingReview"
        @save="handleReviewSave"
      />
      <ModalAdicionarLista
        v-model="showListModal"
        :media-id="item?.mediaId"
        :media-kind="item?.kind"
        :item-title="item?.title"
      />
      <ModalConfirmacao
        v-model="showDeleteReviewModal"
        title="Excluir avaliação?"
        message="Sua avaliação será removida permanentemente."
        confirm-label="Sim, Excluir"
        @confirm="confirmReviewDelete"
      />
    </template>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import api from '../services/api';
import { useAuthStore } from '../stores/auth.store';
import BackButton from '../components/BackButton.vue';
import StarRating from '../components/StarRating.vue';
import ModalEscreverAvaliacao from '../components/EscreverAvaliacao.vue';
import ModalAdicionarLista from '../components/ModalAdicionarLista.vue';
import ModalConfirmacao from '../components/ModalConfirmacao.vue';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();
const authStore = useAuthStore();

const loading = ref(false);
const item = ref(null);
const reviews = ref([]);
const myStatuses = ref([]);
const showReviewModal = ref(false);
const editingReview = ref(null);
const showListModal = ref(false);
const showDeleteReviewModal = ref(false);
const deletingReviewId = ref(null);
const statusLoading = ref(null);

const PLACEHOLDER_IMAGE = 'https://placehold.co/240x360/e5e7eb/6b7280?text=Sem+Capa';

const statusButtons = computed(() => {
  if (!item.value) return [];

  if (item.value.kind === 'BOOK') {
    return [
      {
        status: 'WANT_TO_READ',
        label: 'Quero Ler',
        icon: 'star_outline',
      },
      {
        status: 'READING',
        label: 'Lendo',
        icon: 'auto_stories',
      },
      {
        status: 'READ',
        label: 'Concluído',
        icon: 'check_circle_outline',
      },
    ];
  }

  return [
    {
      status: 'WATCHLIST',
      label: 'Quero Assistir',
      icon: 'bookmark_border',
    },
    {
      status: 'WATCHED',
      label: 'Assistido',
      icon: 'check_circle_outline',
    },
  ];
});

onMounted(() => {
  fetchDetails();
});

watch(
  () => `${route.params.type}-${route.params.externalId}`,
  () => {
    fetchDetails();
  }
);

const fetchDetails = async () => {
  const type = route.params.type;
  const externalId = route.params.externalId;

  if (!['book', 'movie'].includes(type) || !externalId) {
    router.push('/');
    return;
  }

  loading.value = true;

  try {
    let response;

    if (type === 'book') {
      response = await api.get(`/books/${externalId}`);
      normalizeBookResponse(response.data);
    }

    if (type === 'movie') {
      response = await api.get(`/movies/${externalId}`);
      normalizeMovieResponse(response.data);
    }

    await loadMyStatuses();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao carregar detalhes',
    });

    item.value = null;
  } finally {
    loading.value = false;
  }
};

const normalizeBookResponse = (data) => {
  const book = data.book;
  const details = book?.bookDetails;

  item.value = {
    mediaId: book.id,
    externalId: details?.googleBooksId,
    kind: 'BOOK',
    title: book.title || 'Livro sem título',
    creator: details?.authors?.length
      ? `por ${details.authors.join(', ')}`
      : 'Autor desconhecido',
    rating: Number(data.averageRating || 0).toFixed(1),
    reviewsCount: data.totalReviews || 0,
    image: book.posterPath || PLACEHOLDER_IMAGE,
    tags: getBookTags(book),
    mainInfo: details?.pageCount ? `${details.pageCount}` : '-',
    year: formatYear(book.releaseDate),
    synopsis: stripHtml(book.description) || 'Sem sinopse disponível.',
  };

  reviews.value = normalizeReviews(data.reviews || []);
};

const normalizeMovieResponse = (data) => {
  const movie = data.movie;

  item.value = {
    mediaId: movie.id,
    externalId: movie.tmdbId,
    kind: 'MOVIE',
    title: movie.title || 'Filme sem título',
    creator: 'Filme',
    rating: Number(data.averageRating || 0).toFixed(1),
    reviewsCount: data.totalReviews || 0,
    image: movie.poster_url || PLACEHOLDER_IMAGE,
    tags: movie.genres?.length
      ? movie.genres.map((genre) => genre.name)
      : ['Filme'],
    mainInfo: formatRuntime(movie.runtime),
    year: formatYear(movie.release_date),
    synopsis: movie.overview || 'Sem sinopse disponível.',
  };

  reviews.value = normalizeReviews(data.reviews || []);
};

const stripHtml = (text) => {
  if (!text) return '';
  return text
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
};

const normalizeReviews = (backendReviews) => {
  return backendReviews.map((review) => ({
    id: review.id,
    userId: review.user?.id || review.userId,
    user: {
      name: review.user?.name || 'Usuário',
      avatar: review.user?.avatar || null,
    },
    date: formatFullDate(review.createdAt),
    rating: Number(review.rating || 0),
    comment: review.content || 'Sem comentário.',
    likes: review.likes?.length || 0,
    likedByMe:
      review.likes?.some((like) => like.userId === authStore.user?.id) || false,
  }));
};

const goToUserProfile = (userId) => {
  if (!userId) return;
  if (userId === authStore.user?.id) {
    router.push('/profile');
  } else {
    router.push(`/users/${userId}`);
  }
};

const toggleReviewLike = async (review) => {
  try {
    const response = await api.post(`/reviews/${review.id}/like`);
    review.likedByMe = response.data.liked;
    review.likes = response.data.likesCount;
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao curtir avaliação',
    });
  }
};

const loadMyStatuses = async () => {
  if (!item.value?.mediaId) return;

  try {
    const response = await api.get('/media-user/me', {
      params: {
        type: item.value.kind,
      },
    });

    myStatuses.value = response.data
      .filter((relation) => relation.media?.id === item.value.mediaId)
      .map((relation) => relation.status);
  } catch {
    myStatuses.value = [];
  }
};

const addStatus = async (status) => {
  if (!item.value?.mediaId) return;

  statusLoading.value = status;

  try {
    await api.post('/media-user', {
      mediaId: item.value.mediaId,
      status,
    });

    await loadMyStatuses();

    $q.notify({
      type: 'positive',
      message: 'Status atualizado com sucesso!',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao atualizar status',
    });
  } finally {
    statusLoading.value = null;
  }
};

const openEditReview = (review) => {
  editingReview.value = review;
  showReviewModal.value = true;
};

watch(showReviewModal, (open) => {
  if (!open) {
    editingReview.value = null;
  }
});

const handleReviewSave = async (payload) => {
  const rating = Number(payload.rating);
  const content = (payload.content ?? payload.comment ?? payload.text ?? '').trim();

  if (!rating) {
    $q.notify({
      type: 'negative',
      message: 'Informe a nota da avaliação.',
    });

    return;
  }

  try {
    if (editingReview.value) {
      await api.patch(`/reviews/${editingReview.value.id}`, {
        rating,
        content,
      });
    } else {
      await api.post('/reviews', {
        mediaId: item.value.mediaId,
        rating,
        content,
      });
    }

    showReviewModal.value = false;
    editingReview.value = null;

    $q.notify({
      type: 'positive',
      message: 'Avaliação salva com sucesso!',
    });

    await fetchDetails();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao salvar avaliação',
    });
  }
};

const openDeleteReviewConfirm = (reviewId) => {
  deletingReviewId.value = reviewId;
  showDeleteReviewModal.value = true;
};

const confirmReviewDelete = async () => {
  if (!deletingReviewId.value) return;

  try {
    await api.delete(`/reviews/${deletingReviewId.value}`);
    showDeleteReviewModal.value = false;
    deletingReviewId.value = null;

    $q.notify({
      type: 'positive',
      message: 'Avaliação excluída com sucesso!',
    });

    await fetchDetails();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao excluir avaliação',
    });
  }
};

const toggleFavorite = async () => {
  if (!item.value?.mediaId) return;

  statusLoading.value = 'FAVORITE';

  try {
    if (hasStatus('FAVORITE')) {
      await api.delete(`/media-user/${item.value.mediaId}/FAVORITE`);

      $q.notify({
        type: 'positive',
        message: 'Removido dos favoritos.',
      });
    } else {
      await api.post('/media-user', {
        mediaId: item.value.mediaId,
        status: 'FAVORITE',
      });

      $q.notify({
        type: 'positive',
        message: 'Adicionado aos favoritos!',
      });
    }

    await loadMyStatuses();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao atualizar favorito',
    });
  } finally {
    statusLoading.value = null;
  }
};

const hasStatus = (status) => {
  return myStatuses.value.includes(status);
};

const getBookTags = (book) => {
  const tags = ['Livro'];

  if (book?.bookDetails?.pageCount) {
    tags.push(`${book.bookDetails.pageCount} pág.`);
  }

  if (book?.bookDetails?.publisher) {
    tags.push(book.bookDetails.publisher);
  }

  return tags;
};

const formatYear = (date) => {
  if (!date) return '-';

  const year = new Date(date).getFullYear();

  return Number.isNaN(year) ? '-' : year;
};

const formatRuntime = (minutes) => {
  if (!minutes) return '-';

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (!hours) return `${rest}min`;

  return `${hours}h ${rest}min`;
};

const formatFullDate = (date) => {
  if (!date) return '';

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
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
</style>