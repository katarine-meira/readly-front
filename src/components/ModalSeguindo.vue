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
            Seguindo
          </h3>

          <p class="text-xs text-gray-400 font-medium truncate">
            Contas e amigos que você acompanha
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
          seguindo-scroll
        "
      >
        <div
          v-for="user in seguindo"
          :key="user.id"
          class="first:pt-0 flex items-center justify-between gap-2"
        >
          <div
            class="flex items-center gap-2.5 min-w-0 cursor-pointer hover:opacity-80"
            @click="goToUserProfile(user.id)"
          >
            <q-avatar
              size="32px"
              color="indigo-1"
              text-color="indigo-7"
              class="border border-indigo-100 shrink-0 text-xs font-bold"
            >
              <img
                v-if="user.avatar"
                :src="user.avatar"
                :alt="user.name"
              />
              <span v-else>{{ (user.name || 'U').charAt(0).toUpperCase() }}</span>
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
            v-if="user.id !== authStore.user?.id"
            outline
            no-caps
            dense
            :color="user.isFollowing ? 'grey-5' : 'indigo-7'"
            :label="user.isFollowing ? 'Seguindo' : 'Seguir'"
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
              user.isFollowing
                ? 'text-gray-500 hover:bg-gray-50'
                : 'text-indigo-600 hover:bg-indigo-50/40'
            "
            @click="toggleFollow(user)"
          />
        </div>

        <!-- Estado vazio -->
        <div
          v-if="seguindo.length === 0"
          class="h-full flex flex-col items-center justify-center text-center"
        >
          <q-icon
            name="person_add"
            size="38px"
            class="text-gray-300 mb-2"
          />

          <p class="text-sm font-semibold text-gray-500">
            Você ainda não segue ninguém
          </p>

          <p class="text-xs text-gray-400 mt-1">
            Explore perfis para encontrar novos leitores.
          </p>
        </div>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';
import { useAuthStore } from '../stores/auth.store';

const router = useRouter();
const authStore = useAuthStore();

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  userId: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue', 'updated']);

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const seguindo = ref([]);

const goToUserProfile = (targetId) => {
  isOpen.value = false;
  if (targetId === authStore.user?.id) {
    router.push('/profile');
  } else {
    router.push(`/users/${targetId}`);
  }
};

const loadFollowing = async () => {
  if (!props.userId) return;

  try {
    const myId = authStore.user?.id;
    const [response, myFollowingRes] = await Promise.all([
      api.get(`/follow/${props.userId}/following`),
      myId && myId !== props.userId
        ? api.get(`/follow/${myId}/following`)
        : Promise.resolve(null),
    ]);

    const myFollowingIds = myFollowingRes
      ? new Set(myFollowingRes.data.map((i) => i.following?.id || i.followingId))
      : null;

    seguindo.value = response.data.map((item) => ({
      id: item.following.id,
      name: item.following.name,
      username: item.following.username || item.following.name.toLowerCase().replace(/\s+/g, '_'),
      avatar: item.following.avatar || null,
      isFollowing: myFollowingIds ? myFollowingIds.has(item.following.id) : true,
    }));
  } catch {
    seguindo.value = [];
  }
};

watch(isOpen, (open) => {
  if (open) {
    loadFollowing();
  }
});

const toggleFollow = async (user) => {
  try {
    if (user.isFollowing) {
      await api.delete(`/follow/${user.id}`);
      user.isFollowing = false;
    } else {
      await api.post(`/follow/${user.id}`);
      user.isFollowing = true;
    }

    emit('updated');
  } catch {
    // mantém UI consistente em caso de erro
  }
};
</script>

<style scoped>
.seguindo-scroll {
  scrollbar-width: thin;
  scrollbar-color: #c7d2fe transparent;
}

.seguindo-scroll::-webkit-scrollbar {
  width: 5px;
}

.seguindo-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.seguindo-scroll::-webkit-scrollbar-thumb {
  background: #c7d2fe;
  border-radius: 999px;
}

.seguindo-scroll::-webkit-scrollbar-thumb:hover {
  background: #a5b4fc;
}
</style>