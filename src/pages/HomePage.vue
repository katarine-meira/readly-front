<template>
  <q-page class="flex flex-col gap-4">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-1">
      <div>
        <h1 class="text-xl font-bold text-gray-900 tracking-tight">
          Feed de Atividades
        </h1>

        <p class="text-xs text-gray-500">
          Veja o que a comunidade e seus amigos estão lendo e assistindo
        </p>
      </div>

      <div class="flex items-center gap-6 border-b border-gray-200">
        <button
          type="button"
          class="border-0 bg-transparent pb-2.5 text-sm font-bold transition-all cursor-pointer -mb-px"
          :class="feedStore.mode === 'foryou' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400 hover:text-gray-700'"
          @click="switchMode('foryou')"
        >
          Para Você
        </button>

        <button
          type="button"
          class="border-0 bg-transparent pb-2.5 text-sm font-bold transition-all cursor-pointer -mb-px"
          :class="feedStore.mode === 'following' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400 hover:text-gray-700'"
          @click="switchMode('following')"
        >
          Seguindo
        </button>
      </div>
    </div>

    <Transition name="fade" mode="out-in">
      <div
        v-if="feedStore.loading"
        key="loading"
        class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm"
      >
        <div class="flex gap-4">
          <q-skeleton type="QAvatar" size="36px" />

          <div class="flex-1">
            <q-skeleton type="text" width="60%" />
            <q-skeleton type="text" width="25%" />

            <div class="mt-3 bg-gray-50 p-3 rounded-lg">
              <q-skeleton height="80px" />
            </div>
          </div>
        </div>
      </div>

      <div
        v-else-if="activities.length === 0"
        :key="`empty-${feedStore.mode}`"
        class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center"
      >
        <q-icon name="dynamic_feed" size="36px" class="text-gray-300 mb-2" />

        <p class="text-sm font-medium text-gray-700">
          {{ feedStore.mode === 'following' ? 'Seu feed de Seguindo está vazio.' : 'Nenhuma atividade por aqui ainda.' }}
        </p>

        <p class="text-xs text-gray-500 mt-1">
          {{
            feedStore.mode === 'following'
              ? 'Siga outros usuários na busca acima para acompanhar o que eles estão lendo e avaliando.'
              : 'Avalie ou atualize o status de um livro ou filme para aparecer no feed.'
          }}
        </p>
      </div>

      <div v-else :key="`list-${feedStore.mode}`" class="flex flex-col gap-4">
        <div
          v-for="activity in activities"
          :key="activity.id"
          class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex gap-4"
        >
          <q-avatar
            size="36px"
            color="indigo-1"
            text-color="indigo-7"
            class="mt-0.5 border border-indigo-100 cursor-pointer text-xs font-bold"
            @click="goToUser(activity.user?.id)"
          >
            <img
              v-if="activity.user?.avatar"
              :src="activity.user.avatar"
              alt="Avatar"
            />
            <span v-else>{{ (activity.user?.name || 'U').charAt(0).toUpperCase() }}</span>
          </q-avatar>

          <div class="flex-1 min-w-0">
            <div class="text-sm text-gray-900">
              <span
                class="font-semibold cursor-pointer hover:underline"
                @click="goToUser(activity.user?.id)"
              >
                {{ activity.user?.name || 'Usuário' }}
              </span>

              <span class="text-gray-500">
                {{ ' ' + getActivityAction(activity) + ' ' }}
              </span>

              <span
                class="font-semibold cursor-pointer hover:underline"
                @click="goToMedia(activity.media)"
              >
                {{ activity.media?.title || 'Mídia' }}
              </span>
            </div>

            <div class="text-xs text-gray-400 mb-3">
              {{ formatDate(activity.createdAt) }}
            </div>

            <div
              class="flex gap-4 bg-gray-50 p-3 rounded-lg border border-gray-100 cursor-pointer hover:bg-gray-100/70 transition-colors"
              @click="goToMedia(activity.media)"
            >
              <img
                :src="getMediaCover(activity.media)"
                class="w-14 h-20 object-cover rounded shadow-sm bg-gray-200 flex-shrink-0"
                alt="Capa"
                @error="handleImageError"
              />

              <div class="flex flex-col justify-center min-w-0">
                <StarRating
                  v-if="activity.type === 'REVIEW'"
                  :model-value="Number(activity.review?.rating || 0)"
                  :size="14"
                  readonly
                  class="mb-1.5"
                />

                <p class="text-xs text-gray-600 leading-relaxed max-w-md m-0">
                  {{ getActivityDescription(activity) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <div v-if="feedStore.hasMore" class="flex justify-center pt-1 pb-4">
      <q-btn
        outline
        no-caps
        color="indigo-7"
        label="Carregar mais"
        :loading="feedStore.loadingMore"
        class="rounded-xl px-6 text-xs font-bold"
        @click="feedStore.loadMore()"
      />
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import StarRating from '../components/StarRating.vue';
import { useFeedStore } from '../stores/feed.store';

const router = useRouter();
const feedStore = useFeedStore();

const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500';
const PLACEHOLDER_IMAGE = 'https://placehold.co/120x180/e5e7eb/6b7280?text=Sem+Capa';

onMounted(() => {
  feedStore.getFeed({ mode: feedStore.mode, reset: true });
});

const activities = computed(() => feedStore.activities);

const switchMode = (mode) => {
  if (feedStore.mode === mode) return;
  feedStore.getFeed({ mode, reset: true });
};

const goToUser = (userId) => {
  if (!userId) return;
  router.push(`/users/${userId}`);
};

const goToMedia = (media) => {
  if (!media) return;

  const isBook = media.type === 'BOOK';
  const externalId = isBook
    ? media.bookDetails?.googleBooksId
    : media.movieDetails?.tmdbId;

  if (!externalId) return;

  router.push({
    name: 'details-item',
    params: {
      type: isBook ? 'book' : 'movie',
      externalId,
    },
  });
};

const getActivityAction = (activity) => {
  if (activity.type === 'REVIEW') {
    return 'avaliou';
  }

  const statusMap = {
    FAVORITE: 'favoritou',
    WATCHED: 'assistiu',
    WATCHLIST: 'quer assistir',
    READ: 'concluiu',
    READING: 'está lendo',
    WANT_TO_READ: 'quer ler',
  };

  return statusMap[activity.status] || 'interagiu com';
};

const getActivityDescription = (activity) => {
  if (activity.type === 'REVIEW') {
    return activity.review?.content || 'Sem comentário.';
  }

  return `${activity.user?.name || 'Usuário'} ${getActivityAction(activity)} ${activity.media?.title || 'essa mídia'}.`;
};

const getMediaCover = (media) => {
  if (!media?.posterPath) {
    return PLACEHOLDER_IMAGE;
  }

  if (media.type === 'MOVIE' && media.posterPath.startsWith('/')) {
    return `${TMDB_IMAGE_URL}${media.posterPath}`;
  }

  return media.posterPath.replace('http://', 'https://');
};

const handleImageError = (event) => {
  event.target.src = PLACEHOLDER_IMAGE;
};

const formatDate = (date) => {
  if (!date) return '';

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  }).format(new Date(date));
};
</script>
