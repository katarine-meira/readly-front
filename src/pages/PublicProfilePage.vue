<template>
  <q-page class="animate-fade pb-10">
    <BackButton />

    <div v-if="loading" class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
      <q-skeleton type="QAvatar" size="72px" />
      <q-skeleton type="text" width="40%" class="mt-3" />
      <q-skeleton type="text" width="70%" />
    </div>

    <div v-else-if="!profile" class="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm">
      <p class="text-sm font-semibold text-gray-600">Usuário não encontrado.</p>
    </div>

    <template v-else>
      <div class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-6">
        <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <q-avatar size="80px" color="indigo-1" text-color="indigo-7" class="border border-indigo-100 shadow-sm shrink-0 text-2xl font-bold">
            <img v-if="profile.avatar" :src="profile.avatar" alt="Foto de Perfil" />
            <span v-else>{{ (profile.name || 'U').charAt(0).toUpperCase() }}</span>
          </q-avatar>

          <div class="flex-1 min-w-0 space-y-1.5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 class="text-xl font-bold text-gray-900 leading-tight m-0">{{ profile.name }}</h1>
                <p v-if="profile.username" class="text-xs text-gray-400 font-medium m-0 mt-0.5">@{{ profile.username }}</p>
              </div>

              <q-btn
                v-if="authStore.user?.id !== profile.id"
                :outline="isFollowing"
                :unelevated="!isFollowing"
                no-caps
                :color="isFollowing ? 'grey-6' : 'indigo-7'"
                :label="isFollowing ? 'Seguindo' : (followsMe ? 'Seguir de volta' : 'Seguir')"
                :loading="togglingFollow"
                class="rounded-xl px-5 py-1.5 text-xs font-bold"
                @click="toggleFollow"
              />
            </div>

            <p class="text-sm text-gray-600 max-w-xl leading-relaxed">
              {{ profile.bio || 'Sem bio adicionada ainda.' }}
            </p>

            <div class="flex items-center justify-center sm:justify-start gap-4 pt-2 text-xs text-gray-500">
              <span
                :class="canViewFollowLists ? 'cursor-pointer hover:underline' : ''"
                @click="canViewFollowLists && (showSeguidoresModal = true)"
              >
                <strong class="text-gray-900">{{ profile.stats?.followers || 0 }}</strong> seguidores
              </span>
              <span
                :class="canViewFollowLists ? 'cursor-pointer hover:underline' : ''"
                @click="canViewFollowLists && (showSeguindoModal = true)"
              >
                <strong class="text-gray-900">{{ profile.stats?.following || 0 }}</strong> seguindo
              </span>
              <span><strong class="text-gray-900">{{ profile.stats?.reviews || 0 }}</strong> avaliações</span>
              <span><strong class="text-gray-900">{{ profile.stats?.lists || 0 }}</strong> listas</span>
            </div>

            <ModalSeguidores
              v-model="showSeguidoresModal"
              :user-id="profile.id"
              @updated="loadProfile"
            />
            <ModalSeguindo
              v-model="showSeguindoModal"
              :user-id="profile.id"
              @updated="loadProfile"
            />
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm mb-6">
        <h2 class="text-base font-bold text-gray-900 mb-4">Avaliações Recentes</h2>

        <div v-if="!profile.reviews?.length" class="text-xs text-gray-400">
          Nenhuma avaliação publicada ainda.
        </div>

        <div v-else class="divide-y divide-gray-100 space-y-4">
          <div
            v-for="review in profile.reviews"
            :key="review.id"
            class="pt-4 first:pt-0 cursor-pointer"
            @click="goToMedia(review.media)"
          >
            <div class="flex items-center justify-between gap-2 mb-1">
              <span class="text-xs font-bold text-gray-900 hover:underline">
                {{ review.media?.title }}
              </span>
              <div class="flex items-center gap-1.5 shrink-0">
                <q-rating :model-value="Number(review.rating)" readonly size="14px" color="amber" />
                <span class="text-xs font-bold text-amber-600">{{ Number(review.rating).toFixed(1) }}</span>
              </div>
            </div>
            <p class="text-xs text-gray-600 leading-relaxed">
              {{ review.content || 'Sem comentário.' }}
            </p>
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
        <h2 class="text-base font-bold text-gray-900 mb-4">Listas Públicas</h2>

        <div v-if="!profile.lists?.length" class="text-xs text-gray-400">
          Nenhuma lista pública disponível.
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="list in profile.lists"
            :key="list.id"
            class="border border-gray-100 rounded-xl p-4 cursor-pointer hover:border-indigo-200 hover:bg-indigo-50/20 transition-colors"
            @click="openListModal(list)"
          >
            <h3 class="text-sm font-bold text-gray-900 m-0">{{ list.name }}</h3>
            <p v-if="list.description" class="text-xs text-gray-500 m-0 mt-0.5">{{ list.description }}</p>
            <p class="text-[11px] text-gray-400 m-0 mt-1">{{ list.items?.length || 0 }} itens</p>
          </div>
        </div>
      </div>

      <q-dialog v-model="showListModal" backdrop-filter="blur(4px)">
        <q-card class="w-[calc(100vw-32px)] max-w-lg max-h-[80vh] bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl flex flex-col overflow-hidden">
          <div class="flex items-start justify-between gap-3 mb-4 shrink-0">
            <div class="min-w-0">
              <h3 class="text-base font-bold text-gray-900 m-0 truncate">
                {{ selectedList?.name }}
              </h3>
              <p v-if="selectedList?.description" class="text-xs text-gray-500 m-0 mt-1">
                {{ selectedList.description }}
              </p>
            </div>
            <q-btn flat round dense icon="close" class="text-gray-400 hover:text-gray-600 shrink-0" v-close-popup />
          </div>

          <div v-if="!selectedList?.items?.length" class="py-8 text-center text-xs text-gray-400">
            Esta lista ainda está vazia.
          </div>

          <div v-else class="flex-1 min-h-0 overflow-y-auto overflow-x-hidden divide-y divide-gray-100 pr-1">
            <div
              v-for="item in selectedList.items"
              :key="item.id"
              class="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3 cursor-pointer hover:bg-gray-50 rounded-xl px-2 transition-colors"
              @click="goToMediaFromList(item.media)"
            >
              <img
                :src="getMediaCover(item.media)"
                :alt="item.media?.title"
                class="w-10 h-14 object-cover rounded-lg bg-gray-100 shrink-0"
              />
              <div class="flex-1 min-w-0">
                <p class="text-xs font-bold text-gray-900 m-0 truncate">{{ item.media?.title }}</p>
                <p class="text-[11px] text-gray-400 m-0 mt-0.5 truncate">
                  {{
                    item.media?.type === 'BOOK'
                      ? (item.media.bookDetails?.authors?.join(', ') || 'Livro')
                      : 'Filme'
                  }}
                </p>
              </div>
              <q-icon name="chevron_right" size="18px" class="text-gray-300 shrink-0" />
            </div>
          </div>
        </q-card>
      </q-dialog>
    </template>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BackButton from '../components/BackButton.vue';
import ModalSeguidores from '../components/ModalSeguidores.vue';
import ModalSeguindo from '../components/ModalSeguindo.vue';
import api from '../services/api';
import { useAuthStore } from '../stores/auth.store';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const loading = ref(true);
const profile = ref(null);
const isFollowing = ref(false);
const followsMe = ref(false);
const togglingFollow = ref(false);
const showSeguidoresModal = ref(false);
const showSeguindoModal = ref(false);
const showListModal = ref(false);
const selectedList = ref(null);

const canViewFollowLists = computed(
  () => isFollowing.value || authStore.user?.id === profile.value?.id,
);

const openListModal = (list) => {
  selectedList.value = list;
  showListModal.value = true;
};

const goToMediaFromList = (media) => {
  showListModal.value = false;
  goToMedia(media);
};

const getMediaCover = (media) => {
  if (!media?.posterPath) {
    return 'https://placehold.co/120x180/e5e7eb/6b7280?text=Sem+Capa';
  }
  if (media.type === 'MOVIE' && media.posterPath.startsWith('/')) {
    return `https://image.tmdb.org/t/p/w500${media.posterPath}`;
  }
  return media.posterPath.replace('http://', 'https://');
};

const loadProfile = async () => {
  loading.value = true;

  try {
    const userId = route.params.id;
    const response = await api.get(`/users/${userId}`);
    profile.value = response.data;

    if (authStore.user?.id && authStore.user.id !== userId) {
      const [followingRes, followersRes] = await Promise.all([
        api.get(`/follow/${authStore.user.id}/following`),
        api.get(`/follow/${authStore.user.id}/followers`),
      ]);
      isFollowing.value = followingRes.data.some(
        (item) => (item.following?.id || item.followingId) === userId,
      );
      followsMe.value = followersRes.data.some(
        (item) => (item.follower?.id || item.followerId) === userId,
      );
    }
  } catch {
    profile.value = null;
  } finally {
    loading.value = false;
  }
};

onMounted(loadProfile);
watch(() => route.params.id, loadProfile);

const toggleFollow = async () => {
  if (!profile.value || togglingFollow.value) return;
  togglingFollow.value = true;

  try {
    if (isFollowing.value) {
      await api.delete(`/follow/${profile.value.id}`);
      isFollowing.value = false;
      profile.value.stats.followers = Math.max(0, profile.value.stats.followers - 1);
    } else {
      await api.post(`/follow/${profile.value.id}`);
      isFollowing.value = true;
      profile.value.stats.followers += 1;
    }
  } finally {
    togglingFollow.value = false;
  }
};

const goToMedia = (media) => {
  if (!media) return;
  const isBook = media.type === 'BOOK';
  const externalId = isBook ? media.bookDetails?.googleBooksId : media.movieDetails?.tmdbId;
  if (!externalId) return;

  router.push({
    name: 'details-item',
    params: {
      type: isBook ? 'book' : 'movie',
      externalId,
    },
  });
};
</script>

