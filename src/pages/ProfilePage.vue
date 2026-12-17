<template>
  <div class="animate-fade pb-10">
    <BackButton />
    
    <div class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-6">
      <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
        <q-avatar size="80px" color="indigo-1" text-color="indigo-7" class="border border-indigo-100 shadow-sm shrink-0 text-2xl font-bold">
          <img v-if="userProfile.avatar" :src="userProfile.avatar" alt="Foto de Perfil" />
          <span v-else>{{ userProfile.name.charAt(0).toUpperCase() }}</span>
        </q-avatar>

        <div class="flex-1 min-w-0 space-y-1.5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 class="text-xl font-bold text-gray-900 leading-tight m-0">{{ userProfile.name }}</h1>
              <p class="text-xs text-gray-400 font-medium m-0 mt-0.5">@{{ userProfile.username }}</p>
            </div>
            <q-btn 
              outline 
              no-caps 
              color="indigo-7"
              label="Editar Perfil" 
              icon="edit"
              class="rounded-xl px-4 py-1.5 text-xs font-semibold hover:bg-indigo-50"
              @click="showEditModal = true"
            />
          </div>
          
          <p class="text-sm text-gray-600 max-w-xl leading-relaxed">
            {{ userProfile.bio }}
          </p>

          <div class="flex items-center justify-center sm:justify-start gap-4 pt-2 text-xs">
            <div class="text-gray-500 cursor-pointer hover:underline" @click="showSeguidoresModal = true">
              <span class="font-bold text-gray-900">{{ stats.followers }}</span> seguidores
            </div>
            <div class="text-gray-500 cursor-pointer hover:underline" @click="showSeguindoModal = true">
              <span class="font-bold text-gray-900">{{ stats.following }}</span> seguindo
            </div>
          </div>

          <ModalSeguidores
            v-model="showSeguidoresModal"
            :user-id="authStore.user?.id"
            @updated="loadStats"
          />
          <ModalSeguindo
            v-model="showSeguindoModal"
            :user-id="authStore.user?.id"
            @updated="loadStats"
          />
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
        <div class="flex items-center gap-2 mb-4">
          <q-icon name="auto_stories" size="18px" class="text-indigo-600" />
          <h2 class="text-sm font-bold text-gray-900 uppercase tracking-wider">Jornada Literária</h2>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="bg-indigo-50/30 border border-indigo-50 rounded-xl p-2.5">
            <p class="text-xs text-gray-400 font-medium mb-0.5">Lidos</p>
            <p class="text-lg font-bold text-indigo-700">{{ stats.booksRead }}</p>
          </div>
          <div class="bg-indigo-50/30 border border-indigo-50 rounded-xl p-2.5">
            <p class="text-xs text-gray-400 font-medium mb-0.5">Páginas</p>
            <p class="text-lg font-bold text-indigo-700">{{ stats.pagesRead.toLocaleString('pt-BR') }}</p>
          </div>
          <div class="bg-indigo-50/30 border border-indigo-50 rounded-xl p-2.5">
            <p class="text-xs text-gray-400 font-medium mb-0.5">Resenhas</p>
            <p class="text-lg font-bold text-indigo-700">{{ stats.bookReviews }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
        <div class="flex items-center gap-2 mb-4">
          <q-icon name="movie" size="18px" class="text-amber-500" />
          <h2 class="text-sm font-bold text-gray-900 uppercase tracking-wider">Cinebiografia</h2>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="bg-amber-50/30 border border-amber-50 rounded-xl p-2.5">
            <p class="text-xs text-gray-400 font-medium mb-0.5">Vistos</p>
            <p class="text-lg font-bold text-amber-600">{{ stats.moviesWatched }}</p>
          </div>
          <div class="bg-amber-50/30 border border-amber-50 rounded-xl p-2.5">
            <p class="text-xs text-gray-400 font-medium mb-0.5">Horas</p>
            <p class="text-lg font-bold text-amber-600">{{ stats.movieHours }}h</p>
          </div>
          <div class="bg-amber-50/30 border border-amber-50 rounded-xl p-2.5">
            <p class="text-xs text-gray-400 font-medium mb-0.5">Críticas</p>
            <p class="text-lg font-bold text-amber-600">{{ stats.movieReviews }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-5">
        
        <div class="flex items-center gap-1 bg-gray-100/80 p-1 rounded-xl w-fit">
          <button 
            v-for="tab in ['want', 'reading', 'completed']" 
            :key="tab"
            type="button"
            @click="activeTab = tab"
            class="border-0 appearance-none px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
            :class="activeTab === tab ? 'bg-white text-indigo-700 shadow-sm' : 'bg-transparent text-gray-500 hover:text-gray-800'"
          >
            {{ tabLabels[tab] }}
          </button>
        </div>

        <div class="flex items-center gap-1">
          <q-btn-toggle
            v-model="mediaFilter"
            toggle-color="indigo-7"
            flat
            dense
            no-caps
            class="text-xs font-semibold text-gray-500 custom-toggle"
            :options="[
              { label: 'Tudo', value: 'all' },
              { label: 'Livros', value: 'book' },
              { label: 'Filmes', value: 'movie' }
            ]"
          />
        </div>
      </div>

      <div v-if="shelvedItems.length > 0" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
        <div 
          v-for="item in shelvedItems" 
          :key="item.id"
          class="flex flex-col group cursor-pointer"
          @click="goToDetails(item)"
        >
          <div class="w-full aspect-[3/4] bg-gray-50 border border-gray-100 rounded-xl overflow-hidden mb-2 relative shadow-sm">
            <div class="absolute top-1.5 left-1.5 z-10 flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[8px] font-bold uppercase text-white shadow-xs"
              :class="item.type === 'book' ? 'bg-indigo-600' : 'bg-amber-500'"
            >
              <q-icon :name="item.type === 'book' ? 'auto_stories' : 'movie'" size="10px" />
            </div>
            <img :src="item.image" :alt="item.title" class="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300" />
          </div>
          
          <h3 class="text-xs font-bold text-gray-900 leading-snug line-clamp-2 mb-0.5">
            {{ item.title }}
          </h3>
          <p class="text-[11px] text-gray-400 font-medium truncate">
            {{ item.type === 'book' ? item.author : item.director }}
          </p>
        </div>
      </div>

      <div v-else class="text-center py-10">
        <q-icon name="inventory_2" size="40px" class="text-gray-300 mb-2" />
        <p class="text-sm font-semibold text-gray-400">Nenhum item nesta prateleira</p>
      </div>
    </div>

    <div class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm mt-6">
      <h2 class="text-base font-bold text-gray-900 mb-4">Minhas Avaliações</h2>

      <div v-if="!myReviews.length" class="text-xs text-gray-400 py-4 text-center">
        Você ainda não publicou nenhuma avaliação.
      </div>

      <div v-else class="divide-y divide-gray-100 space-y-4">
        <div
          v-for="review in myReviews"
          :key="review.id"
          class="pt-4 first:pt-0 cursor-pointer hover:bg-gray-50/50 rounded-lg p-2 -m-2 transition-colors"
          @click="goToReviewMedia(review.media)"
        >
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xs font-bold text-gray-900">
              {{ review.media?.title || 'Mídia' }}
            </span>
            <div class="flex items-center gap-1.5 shrink-0">
              <StarRating :model-value="Number(review.rating)" readonly :size="14" />
              <span class="text-xs font-bold text-amber-600">{{ Number(review.rating).toFixed(2).replace(/\.00$/, '.0').replace(/0$/, '') }}</span>
            </div>
          </div>
          <p class="text-xs text-gray-600 leading-relaxed">
            {{ review.content || 'Sem comentário.' }}
          </p>
        </div>
      </div>
    </div>

    <ModalEditarPerfil 
      v-model="showEditModal" 
      :profile-data="userProfile" 
      @save="atualizarPerfil" 
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import api from '../services/api';
import { useAuthStore } from '../stores/auth.store';
import { useMediaUserStore } from '../stores/media-user.store';

import BackButton from '../components/BackButton.vue';
import StarRating from '../components/StarRating.vue';
import ModalEditarPerfil from '../components/EditarPerfil.vue';
import ModalSeguidores from '../components/ModalSeguidores.vue';
import ModalSeguindo from '../components/ModalSeguindo.vue';

const router = useRouter();
const $q = useQuasar();

const authStore = useAuthStore();
const mediaUserStore = useMediaUserStore();

const showSeguidoresModal = ref(false);
const showSeguindoModal = ref(false);
const showEditModal = ref(false);

const stats = ref({
  followers: 0,
  following: 0,
  booksRead: 0,
  pagesRead: 0,
  bookReviews: 0,
  moviesWatched: 0,
  movieHours: 0,
  movieReviews: 0,
});

const loadStats = async () => {
  try {
    const response = await api.get('/users/me/stats');
    stats.value = response.data;
  } catch {
    // mantém zeros em caso de erro
  }
};

const activeTab = ref('reading'); // 'want' | 'reading' | 'completed'
const mediaFilter = ref('all'); // 'all' | 'book' | 'movie'

const tabLabels = {
  want: 'Quero Ver / Ler',
  reading: 'Em Andamento',
  completed: 'Concluído'
};

onMounted(async () => {
  await authStore.getMe();

  await Promise.all([
    loadStats(),
    mediaUserStore.getWantToReadOrWatch(),
    mediaUserStore.getReadingBooks(),
    mediaUserStore.getCompletedMedia(),
  ]);
});

const userProfile = computed(() => {
  const user = authStore.user || {};

  return {
    name: user.name || 'Usuário',
    username: user.username || (user.name || 'usuario').toLowerCase().replace(/\s+/g, '_'),
    bio: user.bio || 'Sem bio adicionada ainda.',
    avatar: user.avatar || null,
  };
});

const myReviews = computed(() => authStore.user?.reviews || []);

const goToReviewMedia = (media) => {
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

const atualizarPerfil = async (dadosAtualizados) => {
  try {
    await authStore.updateProfile(dadosAtualizados);

    showEditModal.value = false;

    $q.notify({
      type: 'positive',
      message: 'Perfil atualizado com sucesso!',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao atualizar perfil.',
    });
  }
};

const allShelfItems = computed(() => {
  const want = mediaUserStore.wantToRead.map((relation) =>
    normalizeShelfItem(relation, 'want')
  );

  const reading = mediaUserStore.reading.map((relation) =>
    normalizeShelfItem(relation, 'reading')
  );

  const completed = mediaUserStore.read.map((relation) =>
    normalizeShelfItem(relation, 'completed')
  );

  return [...want, ...reading, ...completed];
});

const shelvedItems = computed(() => {
  return allShelfItems.value.filter((item) => {
    const matchesStatus = item.status === activeTab.value;
    const matchesMedia =
      mediaFilter.value === 'all' || item.type === mediaFilter.value;

    return matchesStatus && matchesMedia;
  });
});

const normalizeShelfItem = (relation, status) => {
  const media = relation.media;

  if (media?.type === 'BOOK') {
    const details = media.bookDetails;

    return {
      id: relation.id,
      mediaId: media.id,
      type: 'book',
      status,
      title: media.title || 'Livro sem título',
      author: details?.authors?.length
        ? details.authors.join(', ')
        : 'Autor desconhecido',
      image: media.posterPath
        ? media.posterPath.replace('http://', 'https://')
        : 'https://placehold.co/240x360/e5e7eb/6b7280?text=Sem+Capa',
      externalId: details?.googleBooksId,
    };
  }

  const details = media?.movieDetails;

  return {
    id: relation.id,
    mediaId: media?.id,
    type: 'movie',
    status,
    title: media?.title || 'Filme sem título',
    director: 'Filme',
    image: getMovieImage(media?.posterPath),
    externalId: details?.tmdbId,
  };
};

const getMovieImage = (posterPath) => {
  if (!posterPath) {
    return 'https://placehold.co/240x360/e5e7eb/6b7280?text=Sem+Capa';
  }

  if (posterPath.startsWith('/')) {
    return `https://image.tmdb.org/t/p/w500${posterPath}`;
  }

  return posterPath.replace('http://', 'https://');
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

</script>

<style scoped>
.animate-fade {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

:deep(.custom-toggle .q-btn) {
  border-radius: 8px !important;
  font-size: 11px !important;
  padding: 4px 12px !important;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>