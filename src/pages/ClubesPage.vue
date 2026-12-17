<template>
  <q-page class="animate-fade pb-10">
    <BackButton />

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 class="text-xl font-bold text-gray-900 tracking-tight m-0">
          Meus Clubes
        </h1>
        <p class="text-xs text-gray-500 m-0 mt-0.5">
          Participe de clubes de leitura e filmes com seus amigos
        </p>
      </div>

      <div class="flex items-center gap-2">
        <q-btn no-caps outline color="indigo-7" icon="vpn_key" label="Entrar por código"
          class="rounded-xl px-4 py-2 font-semibold text-sm" @click="showJoinCodeModal = true" />

        <q-btn no-caps unelevated color="indigo-7" icon="add" label="Criar Clube"
          class="rounded-xl px-4 py-2 font-semibold text-sm shadow-sm" @click="showCreateModal = true" />
      </div>
    </div>

    <div v-if="loading" class="space-y-3">
      <q-skeleton v-for="n in 3" :key="n" height="110px" class="rounded-2xl" />
    </div>

    <div v-else-if="clubs.length === 0" class="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm">
      <q-icon name="groups" size="44px" class="text-gray-300 mb-2" />
      <p class="text-sm font-semibold text-gray-700 m-0">
        Você ainda não participa de nenhum clube
      </p>
      <p class="text-xs text-gray-500 mt-1 mb-4">
        Crie um clube privado ou entre por um link de convite.
      </p>
      <q-btn no-caps unelevated color="indigo-7" icon="add" label="Criar primeiro clube"
        class="rounded-xl px-5 py-2 text-xs font-semibold" @click="showCreateModal = true" />
    </div>

    <div v-else class="grid grid-cols-1 gap-4">
      <div v-for="club in clubs" :key="club.id"
        class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer"
        @click="router.push(`/clubes/${club.id}`)">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex items-center flex-wrap gap-2 mb-4">
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                :class="club.type === 'BOOK' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-700'">
                <q-icon :name="club.type === 'BOOK' ? 'auto_stories' : 'movie'" size="12px" />
                {{ club.type === 'BOOK' ? 'Clube do Livro' : 'Clube de Filmes' }}
              </span>

              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600">
                <q-icon name="lock" size="11px" />
                Privado
              </span>

              <span v-if="club.myRole === 'MODERATOR'"
                class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50  bg-gray-100 text-gray-600">
                Moderador
              </span>
            </div>

            <h2 class="text-base font-bold text-gray-900 m-0 truncate">
              {{ club.name }}
            </h2>

            <p v-if="club.description" class="text-xs text-gray-500 m-0 mt-1 line-clamp-2">
              {{ club.description }}
            </p>
          </div>

          <q-icon name="chevron_right" size="20px" class="text-gray-300 shrink-0 mt-1" />
        </div>

        <div class="flex items-center flex-wrap gap-4 mt-4 pt-3 border-t border-gray-50 text-xs text-gray-500">
          <span><strong class="text-gray-800">{{ club._count?.members || 1 }}</strong> integrantes</span>
          <span><strong class="text-gray-800">{{ club._count?.chats || 1 }}</strong> chats</span>
          <span v-if="club.cycles?.length">
            Em andamento: <strong class="text-gray-800">{{ club.cycles[0].media?.title }}</strong>
          </span>
        </div>
      </div>
    </div>

    <!-- Modal Entrar por Código -->
    <q-dialog v-model="showJoinCodeModal" persistent backdrop-filter="blur(4px)">
      <q-card class="w-full max-w-sm bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-gray-900 m-0">Entrar por Código</h3>
            <p class="text-xs text-gray-400 font-medium m-0">Digite o código fornecido pelo moderador</p>
          </div>
          <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Código do Clube *
          </label>
          <q-input v-model="joinCode" outlined dense bg-color="grey-1" placeholder="Ex: A1B2C3D4"
            @keyup.enter="joinByCode" />
        </div>

        <div class="flex justify-end gap-2 mt-5 pt-3 border-t border-gray-50">
          <q-btn flat no-caps label="Cancelar" class="text-xs font-semibold text-gray-500 rounded-xl px-4"
            v-close-popup />
          <q-btn unelevated no-caps color="indigo-7" label="Entrar" :loading="joiningByCode"
            class="text-xs font-semibold rounded-xl px-5" @click="joinByCode" />
        </div>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showCreateModal" persistent backdrop-filter="blur(4px)">
      <q-card class="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-lg font-bold text-gray-900 m-0">Criar Novo Clube</h3>
            <p class="text-xs text-gray-400 font-medium m-0">Reúna amigos para ler ou assistir juntos</p>
          </div>
          <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Nome do Clube *
            </label>
            <q-input v-model="form.name" outlined dense bg-color="grey-1" placeholder="Ex: Leitores da Madrugada" />
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Descrição
            </label>
            <q-input v-model="form.description" outlined dense type="textarea" rows="3" bg-color="grey-1"
              placeholder="Sobre o que é este clube?" />
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Tipo de Clube *
            </label>
            <q-btn-toggle v-model="form.type" spread no-caps unelevated toggle-color="indigo-7" color="grey-2"
              text-color="grey-8" class="rounded-xl text-xs font-bold" :options="[
                { label: 'Clube do Livro', value: 'BOOK', icon: 'auto_stories' },
                { label: 'Clube de Filmes', value: 'MOVIE', icon: 'movie' },
              ]" />
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Visibilidade
            </label>
            <div class="grid grid-cols-2 gap-2">
              <div class="border-2 border-indigo-600 bg-indigo-50/40 rounded-xl p-3">
                <div class="flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                  <q-icon name="lock" size="15px" />
                  Privado
                </div>
                <p class="text-[11px] text-gray-500 m-0 mt-1">
                  Acesso por convite ou adição do moderador
                </p>
              </div>

              <div class="border border-gray-200 bg-gray-50 rounded-xl p-3 opacity-60 cursor-not-allowed">
                <div class="flex items-center justify-between gap-1 text-xs font-bold text-gray-500">
                  <span class="flex items-center gap-1"><q-icon name="public" size="15px" /> Público</span>
                  <span class="text-[9px] bg-gray-200 px-1.5 py-0.5 rounded">Em breve</span>
                </div>
                <p class="text-[11px] text-gray-400 m-0 mt-1">
                  Funcionalidade futura
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 mt-6 pt-3 border-t border-gray-50">
          <q-btn flat no-caps label="Cancelar" class="text-xs font-semibold text-gray-500 rounded-xl px-4"
            v-close-popup />
          <q-btn unelevated no-caps color="indigo-7" label="Criar Clube" :loading="creating"
            class="text-xs font-semibold rounded-xl px-5" @click="createClub" />
        </div>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import BackButton from '../components/BackButton.vue';
import api from '../services/api';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();

const loading = ref(true);
const creating = ref(false);
const clubs = ref([]);
const showCreateModal = ref(false);
const showJoinCodeModal = ref(false);
const joinCode = ref('');
const joiningByCode = ref(false);

const form = ref({
  name: '',
  description: '',
  type: 'BOOK',
  visibility: 'PRIVATE',
});

const loadClubs = async () => {
  loading.value = true;
  try {
    const response = await api.get('/clubs');
    clubs.value = response.data || [];
  } catch {
    clubs.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  if (route.params.inviteToken) {
    try {
      const res = await api.post(`/clubs/join/${route.params.inviteToken}`);
      $q.notify({
        type: 'positive',
        message: `Você entrou no clube "${res.data.name}"!`,
      });
      router.replace(`/clubes/${res.data.clubId}`);
      return;
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: error.response?.data?.error || 'Convite inválido ou expirado.',
      });
    }
  }

  await loadClubs();
});

const createClub = async () => {
  if (!form.value.name.trim()) {
    $q.notify({ type: 'negative', message: 'Informe o nome do clube.' });
    return;
  }

  creating.value = true;
  try {
    const response = await api.post('/clubs', {
      name: form.value.name.trim(),
      description: form.value.description.trim() || null,
      type: form.value.type,
      visibility: 'PRIVATE',
    });

    showCreateModal.value = false;
    form.value = { name: '', description: '', type: 'BOOK', visibility: 'PRIVATE' };

    $q.notify({ type: 'positive', message: 'Clube criado com sucesso!' });
    router.push(`/clubes/${response.data.id}`);
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao criar clube.',
    });
  } finally {
    creating.value = false;
  }
};

const joinByCode = async () => {
  if (!joinCode.value.trim()) {
    $q.notify({ type: 'negative', message: 'Informe o código do clube.' });
    return;
  }

  joiningByCode.value = true;
  try {
    const res = await api.post('/clubs/join-code', { code: joinCode.value.trim() });
    showJoinCodeModal.value = false;
    joinCode.value = '';
    $q.notify({ type: 'positive', message: `Você entrou no clube "${res.data.name}"!` });
    router.push(`/clubes/${res.data.clubId}`);
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Código inválido.',
    });
  } finally {
    joiningByCode.value = false;
  }
};
</script>
