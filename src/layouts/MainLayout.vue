<template>
  <q-layout view="hHh Lpr fFf" class="bg-gray-50 text-gray-800 antialiased">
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

        <!-- Busca desktop -->
        <div class="gt-sm flex-1 max-w-md mx-6">
          <q-input 
            outlined 
            dense 
            bg-color="grey-1" 
            placeholder="Buscar livros, autores, usuários..."
            class="rounded-full overflow-hidden text-sm custom-search-input"
          >
            <template v-slot:prepend>
              <q-icon name="search" size="18px" class="text-gray-400 pl-1" />
            </template>
          </q-input>
        </div>

        <!-- Menu desktop original -->
        <div class="gt-sm flex items-center gap-2">
          <q-btn
            flat
            no-caps
            class="text-indigo-600 bg-indigo-50 font-medium text-sm rounded-xl px-4 py-1.5"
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
            class="text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-medium text-sm rounded-xl px-3 py-1.5"
            @click="router.push('/explorar')"
          >
            <div class="flex items-center gap-1.5">
              <q-icon name="search" size="18px" class="text-gray-400" />
              <span>Explorar</span>
            </div>
          </q-btn>

          <q-btn
            flat
            no-caps
            class="text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-medium text-sm rounded-xl px-3 py-1.5"
            @click="router.push('/MinhasListas')"
          >
            <div class="flex items-center gap-1.5">
              <q-icon name="list" size="18px" class="text-gray-400" />
              <span>Listas</span>
            </div>
          </q-btn>

          <q-btn
            flat
            no-caps
            class="text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-medium text-sm rounded-xl px-2 py-1 transition-colors duration-200"
          >
            <div class="flex items-center gap-1.5">
              <q-avatar size="24px" class="border border-gray-200">
                <img src="https://cdn.quasar.dev/img/avatar.png" alt="Perfil" />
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
                  @click="handleLogout"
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
            <q-avatar size="24px" class="border border-gray-200">
              <img src="https://cdn.quasar.dev/img/avatar.png" alt="Perfil" />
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
                  @click="handleLogout"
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
            <router-view />
          </main>

          <!-- Sidebar direita só desktop/tablet maior -->
          <aside class=" w-full md:col-span-3 md:sticky md:top-20 order-1 md:order-3">
            <RightSidebar />
          </aside>

        </div>
      </div>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.store';
import LeftSidebar from '../components/LeftSidebar.vue';
import RightSidebar from '../components/RightSidebar.vue';

const router = useRouter();
const authStore = useAuthStore();

const mobileDrawer = ref(false);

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