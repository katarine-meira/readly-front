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

const seguidores = ref([]);

const goToUserProfile = (targetId) => {
  isOpen.value = false;
  if (targetId === authStore.user?.id) {
    router.push('/profile');
  } else {
    router.push(`/users/${targetId}`);
  }
};

const loadFollowers = async () => {
  if (!props.userId) return;

  try {
    const myId = authStore.user?.id || props.userId;
    const [followersRes, followingRes] = await Promise.all([
      api.get(`/follow/${props.userId}/followers`),
      api.get(`/follow/${myId}/following`),
    ]);

    const followingIds = new Set(
      followingRes.data.map((item) => item.following?.id || item.followingId)
    );

    seguidores.value = followersRes.data.map((item) => ({
      id: item.follower.id,
      name: item.follower.name,
      username: item.follower.username || item.follower.name.toLowerCase().replace(/\s+/g, '_'),
      avatar: item.follower.avatar || null,
      isFollowingBack: followingIds.has(item.follower.id),
    }));
  } catch {
    seguidores.value = [];
  }
};

watch(isOpen, (open) => {
  if (open) {
    loadFollowers();
  }
});

const alternarSeguidor = async (user) => {
  try {
    if (user.isFollowingBack) {
      await api.delete(`/follow/${user.id}`);
      user.isFollowingBack = false;
    } else {
      await api.post(`/follow/${user.id}`);
      user.isFollowingBack = true;
    }

    emit('updated');
  } catch {
    // mantém UI consistente em caso de erro
  }
};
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