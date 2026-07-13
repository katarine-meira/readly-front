<template>
  <q-dialog v-model="isOpen" backdrop-filter="blur(4px)">
    <q-card
      class="
        w-[calc(100vw-32px)]
        max-w-sm
        h-[450px]
        bg-white
        border
        border-gray-100
        rounded-2xl
        p-5
        shadow-2xl
        flex
        flex-col
        overflow-hidden
      "
    >
      <!-- Cabeçalho fixo -->
      <div class="flex items-center justify-between mb-4 shrink-0">
        <div class="min-w-0 pr-2">
          <h3 class="text-base font-bold text-gray-900">
            Seguidores
          </h3>

          <p class="text-xs text-gray-400 font-medium truncate">
            Pessoas que acompanham suas estantes
          </p>
        </div>

        <q-btn
          flat
          round
          dense
          icon="close"
          class="text-gray-400 hover:text-gray-600 shrink-0"
          v-close-popup
        />
      </div>

      <!-- Lista com rolagem -->
      <div
        class="
          flex-1
          min-h-0
          overflow-y-auto
          pr-2
          divide-y
          divide-gray-100
          seguidores-scroll
        "
      >
        <div
          v-for="user in seguidores"
          :key="user.id"
          class=" first:pt-0 flex items-center justify-between gap-2"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <q-avatar
              size="32px"
              class="border border-gray-100 shrink-0"
            >
              <img
                :src="user.avatar"
                :alt="user.name"
              />
            </q-avatar>

            <div class="min-w-0">
              <h4
                class="
                  text-xs
                  font-bold
                  text-gray-900
                  truncate
                  leading-tight
                  mb-0.5
                "
              >
                {{ user.name }}
              </h4>

              <p class="text-[10px] text-gray-400 font-medium truncate">
                @{{ user.username }}
              </p>
            </div>
          </div>

          <q-btn
            outline
            no-caps
            dense
            :color="user.isFollowingBack ? 'grey-5' : 'indigo-7'"
            :label="user.isFollowingBack ? 'Seguindo' : 'Seguir de volta'"
            class="
              rounded-xl
              px-3
              py-1
              text-[11px]
              font-bold
              transition-all
              shrink-0
            "
            :class="
              user.isFollowingBack
                ? 'text-gray-500 hover:bg-gray-50'
                : 'text-indigo-600 hover:bg-indigo-50/40'
            "
            @click="alternarSeguidor(user)"
          />
        </div>

        <div
          v-if="seguidores.length === 0"
          class="h-full flex flex-col items-center justify-center text-center"
        >
          <q-icon
            name="group"
            size="38px"
            class="text-gray-300 mb-2"
          />

          <p class="text-sm font-semibold text-gray-500">
            Nenhum seguidor
          </p>
        </div>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue']);

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const alternarSeguidor = (user) => {
  user.isFollowingBack = !user.isFollowingBack;
};

const seguidores = ref([
  {
    id: 1,
    name: 'Sarah Johnson',
    username: 'sarah_j',
    avatar: 'https://cdn.quasar.dev/img/avatar2.jpg',
    isFollowingBack: true
  },
  {
    id: 2,
    name: 'Michael Chen',
    username: 'mike_chen',
    avatar: 'https://cdn.quasar.dev/img/avatar4.jpg',
    isFollowingBack: false
  },
  {
    id: 3,
    name: 'Emily Henry',
    username: 'emily_books',
    avatar: 'https://cdn.quasar.dev/img/avatar3.jpg',
    isFollowingBack: true
  },
  {
    id: 4,
    name: 'Alex Michaelides',
    username: 'alex_m',
    avatar: 'https://cdn.quasar.dev/img/avatar1.jpg',
    isFollowingBack: false
  },
  {
    id: 5,
    name: 'Sophia Martinez',
    username: 'sophia_reads',
    avatar: 'https://cdn.quasar.dev/img/avatar5.jpg',
    isFollowingBack: true
  },
  {
    id: 6,
    name: 'Daniel Wilson',
    username: 'daniel_w',
    avatar: 'https://cdn.quasar.dev/img/avatar6.jpg',
    isFollowingBack: false
  },
  {
    id: 7,
    name: 'Olivia Brown',
    username: 'olivia_books',
    avatar: 'https://cdn.quasar.dev/img/avatar1.jpg',
    isFollowingBack: true
  },
  {
    id: 8,
    name: 'Lucas Miller',
    username: 'lucas_m',
    avatar: 'https://cdn.quasar.dev/img/avatar3.jpg',
    isFollowingBack: false
  },
  {
    id: 9,
    name: 'Emma Davis',
    username: 'emma_reads',
    avatar: 'https://cdn.quasar.dev/img/avatar4.jpg',
    isFollowingBack: true
  },
  {
    id: 10,
    name: 'Noah Anderson',
    username: 'noah_a',
    avatar: 'https://cdn.quasar.dev/img/avatar2.jpg',
    isFollowingBack: false
  }
]);
</script>

<style scoped>
.seguidores-scroll {
  scrollbar-width: thin;
  scrollbar-color: #c7d2fe transparent;
}

.seguidores-scroll::-webkit-scrollbar {
  width: 5px;
}

.seguidores-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.seguidores-scroll::-webkit-scrollbar-thumb {
  background: #c7d2fe;
  border-radius: 999px;
}

.seguidores-scroll::-webkit-scrollbar-thumb:hover {
  background: #a5b4fc;
}
</style>