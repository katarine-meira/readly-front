<template>
  <q-page class="flex flex-col gap-4">
    <div class="animate-fade">
      <BackButton />
      <div class="mb-4">
        <h1 class="text-xl font-bold text-gray-900 tracking-tight">
          Favoritos
        </h1>

        <p class="text-xs text-gray-500">
          Livros e filmes que você amou
        </p>
      </div>

      <div
        v-if="mediaUserStore.loading"
        class="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div
          v-for="n in 4"
          :key="n"
          class="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm"
        >
          <q-skeleton height="220px" square />

          <div class="p-3.5">
            <q-skeleton type="text" width="90%" />
            <q-skeleton type="text" width="60%" />
            <q-skeleton type="text" width="70%" />
          </div>
        </div>
      </div>

      <div
        v-else-if="items.length === 0"
        class="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm"
      >
        <q-icon name="favorite_border" size="42px" class="text-gray-300 mb-2" />

        <p class="text-sm font-semibold text-gray-700">
          Nenhum favorito ainda.
        </p>

        <p class="text-xs text-gray-500 mt-1">
          Quando você favoritar livros ou filmes, eles vão aparecer aqui.
        </p>
      </div>

      <div
        v-else
        class="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div
          v-for="item in items"
          :key="item.mediaId"
          class="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col h-full"
          @click="goToDetails(item)"
        >
          <div class="relative w-full aspect-[3/4] bg-gray-100 overflow-hidden">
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

            <div class="absolute top-2 right-2 z-10 bg-white/90 rounded-full p-1 shadow-sm">
              <q-icon name="favorite" size="18px" class="text-red-500" />
            </div>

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
                {{ item.subtitle }}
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
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import BackButton from '../components/BackButton.vue';
import { useMediaUserStore } from '../stores/media-user.store';

const router = useRouter();
const mediaUserStore = useMediaUserStore();

const PLACEHOLDER_IMAGE = 'https://placehold.co/240x360/e5e7eb/6b7280?text=Sem+Capa';
const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500';

onMounted(() => {
  mediaUserStore.getFavoriteMedia();
});

const items = computed(() => {
  return mediaUserStore.favorites.map((relation) => {
    const media = relation.media;

    if (media?.type === 'BOOK') {
      return normalizeBook(relation);
    }

    return normalizeMovie(relation);
  });
});

const normalizeBook = (relation) => {
  const media = relation.media;
  const details = media?.bookDetails;
  const revs = media?.reviews || [];
  const avg = revs.length
    ? (revs.reduce((s, r) => s + r.rating, 0) / revs.length).toFixed(1)
    : '0.0';

  return {
    id: relation.id,
    mediaId: media?.id,
    type: 'book',
    externalId: details?.googleBooksId,
    title: media?.title || 'Livro sem título',
    subtitle: details?.authors?.length
      ? details.authors.join(', ')
      : 'Autor desconhecido',
    image: media?.posterPath
      ? media.posterPath.replace('http://', 'https://')
      : PLACEHOLDER_IMAGE,
    rating: avg,
    reviews: String(revs.length),
    tags: getBookTags(media),
  };
};

const normalizeMovie = (relation) => {
  const media = relation.media;
  const details = media?.movieDetails;
  const revs = media?.reviews || [];
  const avg = revs.length
    ? (revs.reduce((s, r) => s + r.rating, 0) / revs.length).toFixed(1)
    : '0.0';

  return {
    id: relation.id,
    mediaId: media?.id,
    type: 'movie',
    externalId: details?.tmdbId,
    title: media?.title || 'Filme sem título',
    subtitle: 'Filme',
    image: getMovieImage(media),
    rating: avg,
    reviews: String(revs.length),
    tags: getMovieTags(media),
  };
};

const getBookTags = (media) => {
  const tags = ['Livro'];

  if (media?.bookDetails?.pageCount) {
    tags.push(`${media.bookDetails.pageCount} pág.`);
  }

  return tags;
};

const getMovieTags = (media) => {
  const tags = ['Filme'];

  if (media?.releaseDate) {
    const year = new Date(media.releaseDate).getFullYear();

    if (!Number.isNaN(year)) {
      tags.push(String(year));
    }
  }

  return tags;
};

const getMovieImage = (media) => {
  if (!media?.posterPath) {
    return PLACEHOLDER_IMAGE;
  }

  if (media.posterPath.startsWith('/')) {
    return `${TMDB_IMAGE_URL}${media.posterPath}`;
  }

  return media.posterPath.replace('http://', 'https://');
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
  event.target.src = PLACEHOLDER_IMAGE;
};
</script>

<style scoped>
.animate-fade {
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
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