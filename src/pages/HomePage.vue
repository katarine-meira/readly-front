<template>
  <q-page class="flex flex-col gap-4">
    <div class="mb-1">
      <h1 class="text-xl font-bold text-gray-900 tracking-tight">
        Feed de Atividades
      </h1>

      <p class="text-xs text-gray-500">
        Veja o que seus amigos estão lendo e assistindo
      </p>
    </div>

    <div
      v-if="feedStore.loading"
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
      class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center"
    >
      <q-icon name="dynamic_feed" size="36px" class="text-gray-300 mb-2" />

      <p class="text-sm font-medium text-gray-700">
        Seu feed ainda está vazio.
      </p>

      <p class="text-xs text-gray-500 mt-1">
        Siga outros usuários para ver o que eles estão lendo e avaliando.
      </p>
    </div>

    <div
      v-for="activity in activities"
      :key="activity.id"
      class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex gap-4"
    >
      <q-avatar size="36px" class="mt-0.5 border border-gray-100">
        <img src="https://cdn.quasar.dev/img/avatar2.jpg" alt="Avatar" />
      </q-avatar>

      <div class="flex-1 min-w-0">
        <div class="text-sm text-gray-900">
          <span class="font-semibold cursor-pointer hover:underline">
            {{ activity.user?.name || 'Usuário' }}
          </span>

          <span class="text-gray-500">
            {{ ' ' + getActivityAction(activity) + ' ' }}
          </span>

          <span class="font-semibold cursor-pointer hover:underline">
            {{ activity.media?.title || 'Mídia' }}
          </span>
        </div>

        <div class="text-xs text-gray-400 mb-3">
          {{ formatDate(activity.createdAt) }}
        </div>

        <div class="flex gap-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
          <img
            :src="getMediaCover(activity.media)"
            class="w-14 h-20 object-cover rounded shadow-sm bg-gray-200 flex-shrink-0"
            alt="Capa"
            @error="handleImageError"
          />

          <div class="flex flex-col justify-center min-w-0">
            <q-rating
              v-if="activity.type === 'REVIEW'"
              :model-value="activity.review?.rating || 0"
              size="14px"
              color="amber"
              readonly
              class="mb-1.5"
            />

            <p class="text-xs text-gray-600 leading-relaxed max-w-md">
              {{ getActivityDescription(activity) }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 mt-3 text-gray-500">
          <q-btn
            flat
            dense
            no-caps
            icon="favorite_border"
            label="0"
            size="sm"
            class="px-2 rounded hover:text-red-500 hover:bg-red-50"
          />

          <q-btn
            flat
            dense
            no-caps
            icon="chat_bubble_outline"
            label="0"
            size="sm"
            class="px-2 rounded hover:text-blue-500 hover:bg-blue-50"
          />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useFeedStore } from '../stores/feed.store';

const feedStore = useFeedStore();

const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500';
const PLACEHOLDER_IMAGE = 'https://placehold.co/120x180/e5e7eb/6b7280?text=Sem+Capa';

onMounted(() => {
  feedStore.getFeed();
});

const activities = computed(() => feedStore.activities);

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