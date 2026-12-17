<template>
  <q-page class="animate-fade pb-10">
    <BackButton to="/clubes" label="Voltar para Clubes" />

    <div v-if="loading" class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
      <q-skeleton type="text" width="50%" />
      <q-skeleton type="text" width="80%" class="mt-2" />
      <q-skeleton height="180px" class="mt-4 rounded-xl" />
    </div>

    <div v-else-if="!club" class="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm">
      <p class="text-sm font-semibold text-gray-600 m-0">Clube não encontrado ou acesso negado.</p>
    </div>

    <template v-else>
      <!-- Cabeçalho do Clube -->
      <div class="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-5">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div class="min-w-0 flex-1">
            <div class="flex items-center flex-wrap gap-2 mb-4">
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                :class="club.type === 'BOOK' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-700'">
                <q-icon :name="club.type === 'BOOK' ? 'auto_stories' : 'movie'" size="12px" />
                {{ club.type === 'BOOK' ? 'Clube do Livro' : 'Clube de Filmes' }}
              </span>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600">
                <q-icon name="lock" size="11px" /> Privado
              </span>
            </div>

            <h1 class="text-xl font-bold text-gray-900 m-0">{{ club.name }}</h1>
            <p v-if="club.description" class="text-xs text-gray-500 m-0 mt-1 leading-relaxed">
              {{ club.description }}
            </p>

            <div class="flex items-center flex-wrap gap-4 mt-3 text-xs text-gray-500">
              <span>Moderador: <strong class="text-gray-800">{{ club.moderator?.name }}</strong></span>
              <span class="cursor-pointer hover:underline" @click="showMembersModal = true">
                <strong class="text-gray-800">{{ club.members?.length || 0 }}</strong> integrantes
              </span>
            </div>
          </div>

          <div v-if="isModerator" class="flex items-center gap-2 shrink-0 flex-wrap">
            <q-btn outline no-caps color="indigo-7" icon="link" label="Convidar"
              class="rounded-xl px-3.5 text-xs font-bold" @click="showInviteModal = true" />
            <q-btn outline no-caps color="grey-7" icon="settings" label="Configurações"
              class="rounded-xl px-3.5 text-xs font-bold" @click="openSettingsModal" />
          </div>
        </div>
      </div>

      <!-- Abas Ciclos / Chats -->
      <div class="flex items-center gap-6 border-b border-gray-200 mb-5">
        <button type="button"
          class="border-0 bg-transparent pb-2.5 text-sm font-bold transition-all cursor-pointer -mb-px"
          :class="activeTab === 'cycles' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400 hover:text-gray-700'"
          @click="activeTab = 'cycles'">
          {{ club.type === 'BOOK' ? 'Ciclos de Leitura' : 'Ciclos de Exibição' }}
        </button>

        <button type="button"
          class="border-0 bg-transparent pb-2.5 text-sm font-bold transition-all cursor-pointer -mb-px"
          :class="activeTab === 'chats' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400 hover:text-gray-700'"
          @click="activeTab = 'chats'">
          Chats ({{ club.chats?.length || 0 }})
        </button>
      </div>

      <ClubCyclePanel v-if="activeTab === 'cycles'" :club-id="club.id" :club-type="club.type"
        :is-moderator="isModerator" :cycles="club.cycles || []" @refresh="loadClub" />

      <ClubChatPanel v-else :club-id="club.id" :club-type="club.type" :chats="club.chats || []"
        @refresh-club="loadClub" />

      <!-- Modal Integrantes -->
      <q-dialog v-model="showMembersModal" backdrop-filter="blur(4px)">
        <q-card class="w-[calc(100vw-32px)] max-w-sm bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-bold text-gray-900 m-0">Integrantes</h3>
            <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
          </div>

          <div v-if="isModerator" class="relative mb-4">
            <q-input v-model="memberSearch" outlined dense clearable bg-color="grey-1"
              placeholder="Buscar usuário por nome ou @username..." @clear="clearMemberSearch">
              <template #prepend>
                <q-icon name="search" size="18px" class="text-gray-400" />
              </template>
            </q-input>

            <div v-if="memberSearch && memberSearch.trim().length >= 2"
              class="absolute left-0 right-0 top-full mt-1.5 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden">
              <div v-if="searchingMembers" class="p-3 text-center text-xs text-gray-400">
                Buscando usuários...
              </div>
              <div v-else-if="filteredUserResults.length === 0" class="p-3 text-center text-xs text-gray-400">
                Nenhum usuário encontrado
              </div>
              <div v-else class="max-h-52 overflow-y-auto divide-y divide-gray-50">
                <div v-for="u in filteredUserResults" :key="u.id"
                  class="flex items-center justify-between gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer"
                  @click="addMemberById(u.id)">
                  <div class="flex items-center gap-2 min-w-0">
                    <q-avatar size="28px" color="indigo-1" text-color="indigo-7" class="text-[11px] font-bold shrink-0">
                      <img v-if="u.avatar" :src="u.avatar" :alt="u.name" />
                      <span v-else>{{ (u.name || 'U').charAt(0).toUpperCase() }}</span>
                    </q-avatar>
                    <div class="min-w-0">
                      <p class="text-xs font-bold text-gray-900 m-0 truncate">{{ u.name }}</p>
                      <p v-if="u.username" class="text-[11px] text-gray-400 m-0 truncate">@{{ u.username }}</p>
                    </div>
                  </div>
                  <q-btn unelevated no-caps dense color="indigo-7" label="Adicionar"
                    class="rounded-lg px-2.5 text-[11px] font-bold shrink-0" />
                </div>
              </div>
            </div>
          </div>

          <div class="max-h-72 overflow-y-auto divide-y divide-gray-100">
            <div v-for="m in club.members" :key="m.id" class="py-2.5 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0 cursor-pointer" @click="router.push(`/users/${m.user.id}`)">
                <q-avatar size="30px" color="indigo-1" text-color="indigo-7" class="text-xs font-bold shrink-0">
                  <img v-if="m.user?.avatar" :src="m.user.avatar" :alt="m.user.name" />
                  <span v-else>{{ (m.user?.name || 'U').charAt(0).toUpperCase() }}</span>
                </q-avatar>
                <div class="min-w-0">
                  <p class="text-xs font-bold text-gray-900 m-0 truncate">{{ m.user?.name }}</p>
                  <p v-if="m.user?.username" class="text-[11px] text-gray-400 m-0 truncate">@{{ m.user.username }}</p>
                </div>
              </div>

              <div class="flex items-center gap-1 shrink-0">
                <span v-if="m.role === 'MODERATOR'"
                  class="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                  Moderador
                </span>
                <q-btn v-else-if="isModerator" outline no-caps dense color="red-5" icon="person_remove" label="Remover"
                  class="rounded-xl px-2.5 py-0.5 text-[11px] font-bold" @click="removeMember(m.user.id)" />
              </div>
            </div>
          </div>
        </q-card>
      </q-dialog>

      <!-- Modal Configurações (Moderador) -->
      <q-dialog v-model="showSettingsModal" persistent backdrop-filter="blur(4px)">
        <q-card class="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-bold text-gray-900 m-0">Configurações do Clube</h3>
            <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Nome do Clube *
              </label>
              <q-input v-model="settingsForm.name" outlined dense bg-color="grey-1" placeholder="Nome do clube" />
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Descrição
              </label>
              <q-input v-model="settingsForm.description" outlined dense type="textarea" rows="3" bg-color="grey-1"
                placeholder="Sobre o que é este clube?" />
            </div>
          </div>

          <div class="flex justify-end gap-2 mt-5 pt-2 border-t border-gray-50">
            <q-btn flat no-caps label="Cancelar" class="text-xs text-gray-500" v-close-popup />
            <q-btn unelevated no-caps color="indigo-7" label="Salvar" class="rounded-xl px-4 text-xs font-bold"
              @click="saveSettings" />
          </div>
        </q-card>
      </q-dialog>

      <!-- Modal Convite (Link + Código - Apenas Moderador) -->
      <q-dialog v-model="showInviteModal" backdrop-filter="blur(4px)">
        <q-card class="w-full max-w-sm bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold text-gray-900 m-0">Convidar Integrantes</h3>
            <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
          </div>

          <div class="bg-gray-50 border border-gray-100 rounded-xl p-3 space-y-2">
            <span class="block text-[11px] font-bold text-gray-500 uppercase">Código do Clube</span>
            <div class="flex items-center justify-between gap-2">
              <span class="text-lg font-extrabold tracking-widest text-indigo-700">{{ club.inviteCode }}</span>
              <q-btn outline no-caps dense color="indigo-7" icon="content_copy" label="Copiar código"
                class="rounded-lg px-2.5 text-xs font-bold" @click="copyInviteCode" />
            </div>
          </div>

          <div class="bg-gray-50 border border-gray-100 rounded-xl p-3 space-y-2">
            <span class="block text-[11px] font-bold text-gray-500 uppercase">Link de Convite</span>
            <q-btn unelevated no-caps color="indigo-7" icon="link" label="Copiar link de convite"
              class="w-full rounded-xl text-xs font-bold" @click="copyInviteLink" />
          </div>
        </q-card>
      </q-dialog>
    </template>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import BackButton from '../components/BackButton.vue';
import ClubCyclePanel from '../components/ClubCyclePanel.vue';
import ClubChatPanel from '../components/ClubChatPanel.vue';
import api from '../services/api';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();

const loading = ref(true);
const club = ref(null);
const activeTab = ref('cycles');

const showMembersModal = ref(false);
const memberSearch = ref('');
const userSearchResults = ref([]);
const searchingMembers = ref(false);
let memberSearchTimer = null;

const showInviteModal = ref(false);
const showSettingsModal = ref(false);
const settingsForm = ref({ name: '', description: '' });

const isModerator = computed(() => club.value?.myRole === 'MODERATOR');

const existingMemberIds = computed(
  () => new Set((club.value?.members || []).map((m) => m.user?.id || m.userId)),
);

const filteredUserResults = computed(() =>
  userSearchResults.value.filter((u) => !existingMemberIds.value.has(u.id)),
);

watch(memberSearch, (val) => {
  clearTimeout(memberSearchTimer);
  const term = val?.trim() || '';
  if (term.length < 2) {
    userSearchResults.value = [];
    searchingMembers.value = false;
    return;
  }

  searchingMembers.value = true;
  memberSearchTimer = setTimeout(async () => {
    try {
      const res = await api.get('/users', { params: { search: term } });
      userSearchResults.value = res.data || [];
    } catch {
      userSearchResults.value = [];
    } finally {
      searchingMembers.value = false;
    }
  }, 300);
});

const clearMemberSearch = () => {
  memberSearch.value = '';
  userSearchResults.value = [];
};

const loadClub = async () => {
  loading.value = !club.value;
  try {
    const res = await api.get(`/clubs/${route.params.clubId}`);
    club.value = res.data;
  } catch {
    club.value = null;
  } finally {
    loading.value = false;
  }
};

onMounted(loadClub);

const copyInviteLink = async () => {
  if (!club.value?.inviteToken) return;
  const resolved = router.resolve({
    name: 'club-invite',
    params: { inviteToken: club.value.inviteToken },
  });
  const url = `${window.location.origin}${resolved.href}`;
  await navigator.clipboard.writeText(url);
  $q.notify({ type: 'positive', message: 'Link de convite copiado!' });
};

const copyInviteCode = async () => {
  if (!club.value?.inviteCode) return;
  await navigator.clipboard.writeText(club.value.inviteCode);
  $q.notify({ type: 'positive', message: 'Código copiado!' });
};

const addMemberById = async (userId) => {
  try {
    await api.post(`/clubs/${club.value.id}/members`, { userId });
    clearMemberSearch();
    $q.notify({ type: 'positive', message: 'Integrante adicionado!' });
    await loadClub();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao adicionar integrante.',
    });
  }
};

const removeMember = async (memberUserId) => {
  try {
    await api.delete(`/clubs/${club.value.id}/members/${memberUserId}`);
    await loadClub();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao remover integrante.',
    });
  }
};

const openSettingsModal = () => {
  settingsForm.value = {
    name: club.value.name,
    description: club.value.description || '',
  };
  showSettingsModal.value = true;
};

const saveSettings = async () => {
  try {
    await api.patch(`/clubs/${club.value.id}`, {
      name: settingsForm.value.name,
      description: settingsForm.value.description,
    });
    showSettingsModal.value = false;
    $q.notify({ type: 'positive', message: 'Configurações salvas!' });
    await loadClub();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao salvar configurações.',
    });
  }
};
</script>
