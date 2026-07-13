<template>
  <div class="animate-fade pb-10">
    <div class="mb-1">
      <h1 class="text-xl font-bold text-gray-900 tracking-tight">
        Explorar Conteúdo
      </h1>

      <p class="text-xs text-gray-500">
        Descubra sua próxima leitura ou filme favorito
      </p>
    </div>

    <div class="flex items-center gap-2 mb-4">
      <button 
        @click="activeMedia = 'all'"
        class="px-4 py-1.5 rounded-xl text-xs font-bold transition-all border"
        :class="activeMedia === 'all' ? 'bg-indigo-600 border-indigo-600 text-white ' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'"
      >
        Tudo
      </button>
      <button 
        @click="activeMedia = 'book'"
        class="px-4 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5"
        :class="activeMedia === 'book' ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'"
      >
        <q-icon name="auto_stories" size="14px" />
        Livros
      </button>
      <button 
        @click="activeMedia = 'movie'"
        class="px-4 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5"
        :class="activeMedia === 'movie' ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'"
      >
        <q-icon name="movie" size="14px" />
        Filmes
      </button>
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
        >
          <template v-slot:prepend>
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
        <q-btn flat round dense icon="tune" class="text-gray-500 bg-gray-50 border border-gray-100 rounded-xl" size="md" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div 
        v-for="item in filteredItems" 
        :key="item.id"
        class="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col h-full relative group"
      >
        <div class="absolute top-2 left-2 z-10 flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider shadow-sm border border-white"
          :class="item.type === 'book' ? 'bg-indigo-500 text-white' : 'bg-amber-500 text-white'"
        >
          <q-icon :name="item.type === 'book' ? 'auto_stories' : 'movie'" size="11px" />
          <span>{{ item.type === 'book' ? 'Livro' : 'Filme' }}</span>
        </div>

        <div class="relative w-full aspect-[3/4] bg-gray-100 overflow-hidden">
          <img 
            :src="item.image" 
            :alt="item.title"
            class="w-full h-full object-cover transition-transform duration-300 hover:scale-102"
          />
        </div>

        <div class="p-3.5 flex flex-col flex-1 justify-between">
          <div>
            <h3 class="font-bold text-gray-900 text-sm leading-tight mb-0.5 line-clamp-2 min-h-[2.5rem]">
              {{ item.title }}
            </h3>
            <p class="text-xs text-gray-500 font-medium mb-2 truncate">
              {{ item.type === 'book' ? 'De ' + item.author : 'Dirigido por ' + item.director }}
            </p>

            <div class="flex items-center gap-1 mb-3">
              <div class="flex text-amber-400 gap-0.5">
                <q-icon name="star" size="14px" v-for="n in 5" :key="n" />
              </div>
              <span class="text-[11px] font-semibold text-gray-400 ml-1">
                {{ item.rating }} 
                <span class="text-gray-300 font-normal">({{ item.reviews }})</span>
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
</template>

<script setup>
import { ref, computed } from 'vue';

const searchQuery = ref('');
const activeMedia = ref('all'); // 'all' | 'book' | 'movie'
const selectedGenre = ref('Todos os Gêneros');
const selectedSort = ref('Mais Populares');

const genres = ['Todos os Gêneros', 'Ficção', 'Fantasia', 'Mistério', 'Sci-Fi', 'Drama', 'Ação'];
const sortOptions = ['Mais Populares', 'Melhor Avaliados', 'Lançamentos'];

// Mock unificado de livros e filmes
const exploreItems = [
  {
    id: 1,
    type: 'book',
    title: "The Midnight Library",
    author: "Matt Haig",
    rating: "4.2",
    reviews: "2.847",
    image: "https://images-na.ssl-images-amazon.com/images/I/81IzPAn6NfL.jpg",
    tags: ["Fiction", "Fantasy"]
  },
  {
    id: 2,
    type: 'movie',
    title: "Interstellar",
    director: "Christopher Nolan",
    rating: "4.9",
    reviews: "8.941",
    image: "https://image.tmdb.org/t/p/w500/gEU2vYvGBYvSL7Z4BRv367vIe6V.jpg",
    tags: ["Sci-Fi", "Drama"]
  },
  {
    id: 3,
    type: 'book',
    title: "The Silent Patient",
    author: "Alex Michaelides",
    rating: "4.5",
    reviews: "3.921",
    image: "https://images-na.ssl-images-amazon.com/images/I/81AAbXyv6nL.jpg",
    tags: ["Mystery", "Thriller"]
  },
  {
    id: 4,
    type: 'movie',
    title: "Dune: Part Two",
    director: "Denis Villeneuve",
    rating: "4.8",
    reviews: "6.214",
    image: "https://image.tmdb.org/t/p/w500/8b8R8Y3g9eR1vCg6v9gR1vCg6v9.jpg",
    tags: ["Sci-Fi", "Adventure"]
  }
];

// Lógica de Filtro Dinâmico
const filteredItems = computed(() => {
  return exploreItems.filter(item => {
    // Filtro por tipo de mídia
    if (activeMedia.value !== 'all' && item.type !== activeMedia.value) return false;
    
    // Filtro por texto de busca
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      (item.author && item.author.toLowerCase().includes(searchQuery.value.toLowerCase())) ||
      (item.director && item.director.toLowerCase().includes(searchQuery.value.toLowerCase()));
      
    return matchesSearch;
  });
});
</script>

<style scoped>
.animate-fade {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Customizações de inputs para manter o estilo limpo e arredondado */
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
</style>