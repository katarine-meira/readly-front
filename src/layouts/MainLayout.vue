<template>
  <q-layout view="hHh Lpr fFf" class="main-layout bg-gray-50 text-gray-800 antialiased">
    <q-header class="bg-white text-gray-900 border-b border-gray-100" height-hint="64">
      <div class="max-w-[1400px] mx-auto h-14 md:h-16 px-3 md:px-6 flex items-center justify-between gap-2">
        
        <!-- Logo -->
        <div
          @click="router.push('/')"
          class="flex items-center gap-2 text-indigo-700 font-bold text-xl select-none cursor-pointer shrink-0"
        >
          <q-icon name="bookmark" size="26px" class="text-indigo-600" />
          <span
            class="tracking-tight text-gray-900 font-semibold text-lg md:text-xl"
            style="font-family: system-ui, sans-serif;"
          >
            Readly
          </span>
        </div>

        <!-- Busca desktop (exclusiva para usuários) -->
        <div class="gt-sm flex-1 max-w-md mx-6 relative">
          <q-input
            v-model="userSearch"
            outlined
            dense
            clearable
            bg-color="grey-1"
            placeholder="Buscar usuários..."
            class="rounded-full overflow-hidden text-sm custom-search-input"
            @focus="showSearchDropdown = true"
            @clear="clearUserSearch"
          >
            <template v-slot:prepend>
              <q-icon name="search" size="18px" class="text-gray-400 pl-1" />
            </template>
          </q-input>

          <div
            v-if="showSearchDropdown && userSearch && userSearch.trim().length >= 2"
            class="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden"
          >
            <div v-if="searchingUsers" class="p-4 text-center text-xs text-gray-400">
              Buscando usuários...
            </div>

            <div v-else-if="searchResults.length === 0" class="p-4 text-center text-xs text-gray-400">
              Nenhum usuário encontrado
            </div>

            <div v-else class="max-h-72 overflow-y-auto divide-y divide-gray-50">
              <div
                v-for="u in searchResults"
                :key="u.id"
                class="flex items-center justify-between gap-2 px-3.5 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors"
                @click="goToPublicProfile(u.id)"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <q-avatar size="32px" color="indigo-1" text-color="indigo-7" class="border border-indigo-100 shrink-0 text-xs font-bold">
                    <img v-if="u.avatar" :src="u.avatar" :alt="u.name" />
                    <span v-else>{{ userInitial(u.name) }}</span>
                  </q-avatar>

                  <div class="min-w-0">
                    <p class="text-xs font-bold text-gray-900 truncate m-0 leading-tight">{{ u.name }}</p>
                    <p v-if="u.username" class="text-[11px] text-gray-400 truncate m-0 leading-tight mt-0.5">@{{ u.username }}</p>
                  </div>
                </div>

                <q-btn
                  outline
                  no-caps
                  dense
                  :color="u.isFollowing ? 'grey-5' : 'indigo-7'"
                  :label="u.isFollowing ? 'Seguindo' : 'Seguir'"
                  class="rounded-xl px-2.5 py-0.5 text-[11px] font-bold shrink-0"
                  @click.stop="toggleFollowFromSearch(u)"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Menu desktop original -->
        <div class="gt-sm flex items-center gap-2">
          <q-btn
            flat
            no-caps
            :class="navBtnClass(route.path === '/')"
            @click="router.push('/')"
          >
            <div class="flex items-center gap-1.5">
              <q-icon name="home" size="18px" />
              <span>Início</span>
            </div>
          </q-btn>

          <q-btn
            flat
            no-caps
            :class="navBtnClass(route.path.startsWith('/explorar'))"
            @click="router.push('/explorar')"
          >
            <div class="flex items-center gap-1.5">
              <q-icon name="search" size="18px" />
              <span>Explorar</span>
            </div>
          </q-btn>

          <q-btn
            flat
            no-caps
            :class="navBtnClass(route.path.startsWith('/MinhasListas') || route.path.startsWith('/lists'))"
            @click="router.push('/MinhasListas')"
          >
            <div class="flex items-center gap-1.5">
              <q-icon name="list" size="18px" />
              <span>Listas</span>
            </div>
          </q-btn>

          <q-btn
            flat
            no-caps
            :class="navBtnClass(route.path.startsWith('/clubes'))"
            @click="router.push('/clubes')"
          >
            <div class="flex items-center gap-1.5">
              <q-icon name="groups" size="18px" />
              <span>Clubes</span>
            </div>
          </q-btn>

          <q-btn
            flat
            round
            dense
            size="13px"
            icon="notifications_none"
            class="text-gray-600 hover:text-gray-900 hover:bg-gray-50 " 
            @click="loadNotifications"
          >
            <q-badge v-if="unreadCount > 0" color="red-5" floating rounded>
              {{ unreadCount }}
            </q-badge>

            <q-menu
              anchor="bottom right"
              self="top right"
              :offset="[0, 8]"
              class="rounded-2xl shadow-xl border border-gray-100 bg-white"
            >
              <div class="w-80 max-w-[90vw]">
                <div class="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <span class="text-xs font-bold text-gray-900">Notificações</span>
                  <button
                    v-if="unreadCount > 0"
                    type="button"
                    class="border-0 bg-transparent text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer p-0"
                    @click="markAllNotificationsRead"
                  >
                    Marcar todas como lidas
                  </button>
                </div>

                <div v-if="notifications.length === 0" class="p-6 text-center text-xs text-gray-400">
                  Nenhuma notificação por enquanto.
                </div>

                <div v-else class="max-h-72 overflow-y-auto divide-y divide-gray-50">
                  <div
                    v-for="n in notifications"
                    :key="n.id"
                    v-close-popup
                    class="flex items-start gap-2.5 px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                    :class="!n.read ? 'bg-indigo-50/40' : ''"
                    @click="handleNotificationClick(n)"
                  >
                    <q-avatar size="28px" color="indigo-1" text-color="indigo-7" class="text-[11px] font-bold shrink-0">
                      <img v-if="n.actor?.avatar" :src="n.actor.avatar" :alt="n.actor.name" />
                      <span v-else>{{ userInitial(n.actor?.name) }}</span>
                    </q-avatar>

                    <div class="flex-1 min-w-0">
                      <p class="text-xs text-gray-800 m-0 leading-snug">{{ n.message }}</p>
                      <p class="text-[10px] text-gray-400 m-0 mt-1">{{ formatNotificationDate(n.createdAt) }}</p>
                    </div>

                    <span v-if="!n.read" class="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1.5" />
                  </div>
                </div>
              </div>
            </q-menu>
          </q-btn>

          <q-btn
            flat
            no-caps
            class="text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-medium text-sm rounded-xl px-2 py-1 transition-colors duration-200"
          >
            <div class="flex items-center gap-1.5">
              <q-avatar size="24px" color="indigo-1" text-color="indigo-7" class="border border-indigo-100 text-xs font-bold">
                <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="Perfil" />
                <span v-else>{{ userInitial(authStore.user?.name) }}</span>
              </q-avatar>
              <span>Perfil</span>
              <q-icon name="keyboard_arrow_down" size="18px" class="text-gray-400" />
            </div>

            <q-menu
              anchor="bottom right"
              self="top right"
              :offset="[0, 8]" 
              class="rounded-xl shadow-xl border border-gray-100 bg-white"
            >
              <q-list style="min-width: 180px" class="p-1.5 space-y-0.5">
                <q-item 
                  clickable 
                  v-close-popup 
                  @click="goToProfile"
                  class="rounded-lg min-h-[40px] px-3 transition-all duration-150 hover:bg-gray-50"
                >
                  <q-item-section avatar class="min-w-0 pr-2.5">
                    <q-icon name="person_outline" size="18px" class="text-gray-500" />
                  </q-item-section>

                  <q-item-section>
                    <span class="text-sm font-medium text-gray-700">Ver perfil</span>
                  </q-item-section>
                </q-item>

                <q-separator class="my-1 bg-gray-100" />

                <q-item 
                  clickable 
                  v-close-popup 
                  @click="showLogoutConfirm = true"
                  class="rounded-lg min-h-[40px] px-3 transition-all duration-150 hover:bg-red-50"
                >
                  <q-item-section avatar class="min-w-0 pr-2.5">
                    <q-icon name="logout" size="18px" class="text-red-500" />
                  </q-item-section>

                  <q-item-section>
                    <span class="text-sm font-medium text-red-600">Sair</span>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>

          <q-btn
            flat
            round
            dense
            icon="dark_mode"
            class="text-gray-500 hover:text-gray-800 ml-1"
            size="sm"
          />
        </div>

        <!-- Menu mobile -->
        <div class="lt-md flex items-center gap-2">
          <q-btn
            flat
            round
            dense
            icon="home"
            class="text-gray-600"
            @click="router.push('/')"
          />

          <q-btn
            flat
            round
            dense
            icon="search"
            class="text-gray-600"
            @click="router.push('/explorar')"
          />

          <q-btn
            flat
            round
            dense
            icon="list"
            class="text-gray-600"
            @click="router.push('/MinhasListas')"
          />

          <!-- Abre o drawer com o LeftSidebar -->
          <q-btn
            flat
            round
            dense
            icon="menu_book"
            class="text-gray-600"
            @click="mobileDrawer = true"
          />

          <q-btn
            flat
            round
            dense
            class="p-0"
          >
            <q-avatar size="24px" color="indigo-1" text-color="indigo-7" class="border border-indigo-100 text-xs font-bold">
              <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="Perfil" />
              <span v-else>{{ userInitial(authStore.user?.name) }}</span>
            </q-avatar>
            <q-menu
              anchor="bottom right"
              self="top right"
              :offset="[0, 8]" 
              class="rounded-xl shadow-xl border border-gray-100 bg-white"
            >
              <q-list style="min-width: 180px" class="p-1.5 space-y-0.5">
                <q-item 
                  clickable 
                  v-close-popup 
                  @click="goToProfile"
                  class="rounded-lg min-h-[40px] px-3 transition-all duration-150 hover:bg-gray-50"
                >
                  <q-item-section avatar class="min-w-0 pr-2.5">
                    <q-icon name="person_outline" size="18px" class="text-gray-500" />
                  </q-item-section>

                  <q-item-section>
                    <span class="text-sm font-medium text-gray-700">Ver perfil</span>
                  </q-item-section>
                </q-item>

                <q-separator class="my-1 bg-gray-100" />

                <q-item 
                  clickable 
                  v-close-popup 
                  @click="showLogoutConfirm = true"
                  class="rounded-lg min-h-[40px] px-3 transition-all duration-150 hover:bg-red-50"
                >
                  <q-item-section avatar class="min-w-0 pr-2.5">
                    <q-icon name="logout" size="18px" class="text-red-500" />
                  </q-item-section>

                  <q-item-section>
                    <span class="text-sm font-medium text-red-600">Sair</span>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>

          <q-btn
            flat
            round
            dense
            icon="dark_mode"
            class="text-gray-600"
          />
        </div>

      </div>
    </q-header>

    <!-- Drawer mobile com LeftSidebar -->
    <q-drawer
      v-model="mobileDrawer"
      side="right"
      overlay
      behavior="mobile"
      bordered
      :width="310"
      class="bg-gray-50"
    >
      <div class="p-4">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-lg font-bold text-gray-900">
              Menu
            </h3>
            <p class="text-xs text-gray-500">
              Suas estantes e desafios
            </p>
          </div>

          <q-btn
            flat
            round
            dense
            icon="close"
            class="text-gray-500"
            @click="mobileDrawer = false"
          />
        </div>

        <LeftSidebar mobile />
      </div>
    </q-drawer>

    <q-page-container class="pb-20 md:pb-0">
      <div class="max-w-[1400px] mx-auto px-4 py-6">
        <div class="flex flex-col md:grid md:grid-cols-12 gap-6 items-start">
          
          <!-- Sidebar esquerda só desktop/tablet maior -->
          <aside class="gt-sm w-full md:col-span-3 md:sticky md:top-20 order-3 md:order-1">
            <LeftSidebar />
          </aside>

          <!-- Feed ocupa 100% no mobile -->
          <main class="w-full col-span-12 md:col-span-6 min-w-0 order-2 md:order-2">
            <router-view v-slot="{ Component }">
              <Transition name="fade" mode="out-in">
                <component :is="Component" />
              </Transition>
            </router-view>
          </main>

          <!-- Sidebar direita só desktop/tablet maior -->
          <aside class=" w-full md:col-span-3 md:sticky md:top-20 order-1 md:order-3">
            <RightSidebar />
          </aside>

        </div>
      </div>
    </q-page-container>
    <ModalConfirmacao
      v-model="showLogoutConfirm"
      title="Sair da conta?"
      message="Você precisará fazer login novamente para acessar suas estantes e listas."
      icon="logout"
      confirm-label="Sim, Sair"
      confirm-color="red-5"
      @confirm="handleLogout"
    />
  </q-layout>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../services/api';
import { useAuthStore } from '../stores/auth.store';
import LeftSidebar from '../components/LeftSidebar.vue';
import RightSidebar from '../components/RightSidebar.vue';
import ModalConfirmacao from '../components/ModalConfirmacao.vue';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const mobileDrawer = ref(false);
const showLogoutConfirm = ref(false);
const notifications = ref([]);
const unreadCount = ref(0);
let notificationTimer = null;

const loadNotifications = async () => {
  if (!authStore.token) return;
  try {
    const response = await api.get('/notifications');
    notifications.value = response.data?.items || [];
    unreadCount.value = response.data?.unreadCount || 0;
  } catch {
    // silencia em caso de erro temporário
  }
};

const markAllNotificationsRead = async () => {
  try {
    await api.patch('/notifications/read-all');
    notifications.value = notifications.value.map((n) => ({ ...n, read: true }));
    unreadCount.value = 0;
  } catch {
    // silencia em caso de erro
  }
};

const handleNotificationClick = async (notification) => {
  if (!notification.read) {
    try {
      await api.patch(`/notifications/${notification.id}/read`);
      notification.read = true;
      unreadCount.value = Math.max(0, unreadCount.value - 1);
    } catch {
      // silencia em caso de erro
    }
  }

  if (notification.type === 'CLUB_ADD') {
    router.push('/clubes');
    return;
  }

  if (notification.actor?.id) {
    router.push(`/users/${notification.actor.id}`);
  }
};

const formatNotificationDate = (date) => {
  if (!date) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

onMounted(() => {
  loadNotifications();
  notificationTimer = setInterval(loadNotifications, 30000);
});

onUnmounted(() => {
  clearInterval(notificationTimer);
});

const navBtnClass = (active) =>
  active
    ? 'text-indigo-600 bg-indigo-50 font-medium text-sm rounded-xl px-4 py-1.5'
    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-medium text-sm rounded-xl px-3 py-1.5';

const userInitial = (name) => (name || 'U').trim().charAt(0).toUpperCase();
const userSearch = ref('');
const searchResults = ref([]);
const searchingUsers = ref(false);
const showSearchDropdown = ref(false);
let searchTimer = null;

watch(userSearch, (value) => {
  clearTimeout(searchTimer);
  const term = value?.trim() || '';

  if (term.length < 2) {
    searchResults.value = [];
    searchingUsers.value = false;
    return;
  }

  searchingUsers.value = true;
  showSearchDropdown.value = true;

  searchTimer = setTimeout(async () => {
    try {
      const response = await api.get('/users', { params: { search: term } });
      searchResults.value = response.data;
    } catch {
      searchResults.value = [];
    } finally {
      searchingUsers.value = false;
    }
  }, 300);
});

const clearUserSearch = () => {
  userSearch.value = '';
  searchResults.value = [];
  showSearchDropdown.value = false;
};

const goToPublicProfile = (userId) => {
  clearUserSearch();
  router.push(`/users/${userId}`);
};

const toggleFollowFromSearch = async (user) => {
  try {
    if (user.isFollowing) {
      await api.delete(`/follow/${user.id}`);
      user.isFollowing = false;
    } else {
      await api.post(`/follow/${user.id}`);
      user.isFollowing = true;
    }
  } catch {
    // mantém estado atual em caso de erro
  }
};

const goToProfile = () => {
  router.push('/profile');
  mobileDrawer.value = false;
};

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
:deep(.custom-search-input .q-field__control) {
  border-radius: 9999px !important;
  background-color: #f9fafb !important;
}

:deep(.custom-search-input .q-field__border) {
  border-color: #f3f4f6 !important;
}
</style>