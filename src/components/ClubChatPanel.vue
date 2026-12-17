<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between gap-2 flex-wrap">
      <div class="flex items-center gap-2 flex-wrap">
        <q-btn
          v-for="chat in chats"
          :key="chat.id"
          flat
          no-caps
          dense
          class="rounded-xl px-3 py-1.5 text-xs font-bold border"
          :class="selectedChatId === chat.id
            ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'"
          @click="selectChat(chat.id)"
        >
          <span class="mr-1.5">{{ chat.emoji }}</span>
          <span>{{ chat.name }}</span>
        </q-btn>
      </div>

      <q-btn
        outline
        no-caps
        dense
        color="indigo-7"
        icon="add"
        label="Novo Chat"
        class="rounded-xl px-3 py-1 text-xs font-bold"
        @click="showChatModal = true"
      />
    </div>

    <div v-if="activeChat" class="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-4">
      <div class="flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div>
          <h3 class="text-sm font-bold text-gray-900 m-0">
            {{ activeChat.emoji }} {{ activeChat.name }}
          </h3>
          <p v-if="activeChat.description" class="text-xs text-gray-400 m-0 mt-0.5">
            {{ activeChat.description }}
          </p>
        </div>

        <div class="flex items-center gap-2">
          <q-btn
            v-if="!activeChat.isDefault"
            flat
            round
            dense
            icon="delete_outline"
            size="sm"
            class="text-gray-400 hover:text-red-500"
            @click="showDeleteChatConfirm = true"
          />
          <q-btn
            outline
            no-caps
            dense
            color="purple-7"
            icon="poll"
            label="Criar Enquete"
            class="rounded-xl px-3 py-1 text-xs font-bold"
            @click="showPollModal = true"
          />
        </div>
      </div>

      <div v-if="chatLoading" class="py-6">
        <q-skeleton height="80px" class="rounded-xl" />
      </div>

      <template v-else>
        <!-- Enquetes do chat -->
        <div v-if="chatDetails?.polls?.length" class="space-y-3">
          <div
            v-for="poll in chatDetails.polls"
            :key="poll.id"
            class="bg-purple-50/40 border border-purple-100 rounded-xl p-4 space-y-2.5"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-purple-900">{{ poll.question }}</span>
              <span class="text-[11px] text-gray-500">{{ poll.totalVotes }} votos</span>
            </div>

            <div class="space-y-2">
              <div
                v-for="opt in poll.options"
                :key="opt.id"
                class="bg-white border rounded-xl p-2.5 cursor-pointer transition-all"
                :class="opt.votedByMe ? 'border-purple-500 bg-purple-50/30' : 'border-gray-200 hover:border-purple-300'"
                @click="vote(poll.id, opt.id)"
              >
                <div class="flex items-center justify-between gap-2 text-xs">
                  <span class="font-semibold text-gray-800 flex items-center gap-2 min-w-0">
                    <q-icon
                      :name="opt.votedByMe ? 'check_circle' : 'radio_button_unchecked'"
                      size="15px"
                      :class="opt.votedByMe ? 'text-purple-600' : 'text-gray-400'"
                      class="shrink-0"
                    />
                    <img
                      v-if="opt.media"
                      :src="getMediaCover(opt.media)"
                      :alt="opt.label"
                      class="w-7 h-10 object-cover rounded bg-gray-100 shrink-0"
                    />
                    <span class="truncate">{{ opt.label }}</span>
                  </span>
                  <span class="font-bold text-purple-700">
                    {{ poll.totalVotes > 0 ? Math.round((opt.votesCount / poll.totalVotes) * 100) : 0 }}%
                    ({{ opt.votesCount }})
                  </span>
                </div>
                <q-linear-progress
                  :value="poll.totalVotes > 0 ? opt.votesCount / poll.totalVotes : 0"
                  color="purple-6"
                  class="rounded-full h-1.5 mt-1.5"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Mensagens -->
        <div class="max-h-96 overflow-y-auto space-y-3 pr-1">
          <div v-if="!chatDetails?.messages?.length" class="py-8 text-center text-xs text-gray-400">
            Nenhuma mensagem ainda. Comece a conversa!
          </div>

          <div
            v-for="msg in chatDetails?.messages"
            :key="msg.id"
            class="flex items-start gap-2.5"
          >
            <q-avatar size="28px" color="indigo-1" text-color="indigo-7" class="text-[11px] font-bold shrink-0">
              <img v-if="msg.user?.avatar" :src="msg.user.avatar" :alt="msg.user.name" />
              <span v-else>{{ (msg.user?.name || 'U').charAt(0).toUpperCase() }}</span>
            </q-avatar>

            <div class="flex-1 min-w-0 bg-gray-50 rounded-xl px-3 py-2">
              <div class="flex items-center justify-between gap-2 mb-0.5">
                <span class="text-xs font-bold text-gray-900">{{ msg.user?.name }}</span>
                <span class="text-[10px] text-gray-400">{{ formatDate(msg.createdAt) }}</span>
              </div>

              <div v-if="msg.hasSpoiler && !revealedSpoilers[msg.id]" class="mt-1">
                <q-btn
                  outline
                  no-caps
                  dense
                  color="amber-8"
                  icon="visibility_off"
                  label="Contém spoiler • Clique para revelar"
                  class="rounded-lg px-2.5 py-0.5 text-[11px] font-semibold"
                  @click="revealedSpoilers[msg.id] = true"
                />
              </div>

              <p v-else class="text-xs text-gray-700 m-0 leading-relaxed whitespace-pre-line">
                {{ msg.content }}
              </p>
            </div>
          </div>
        </div>

        <!-- Enviar mensagem -->
        <div class="pt-3 border-t border-gray-100 space-y-2">
          <div class="flex items-center gap-2">
            <q-input
              v-model="messageText"
              outlined
              dense
              bg-color="grey-1"
              placeholder="Escreva uma mensagem no chat..."
              class="flex-1"
              @keyup.enter="sendMessage"
            />
            <q-btn
              unelevated
              no-caps
              color="indigo-7"
              icon="send"
              :loading="sendingMessage"
              class="rounded-xl px-4 h-10"
              @click="sendMessage"
            />
          </div>

          <q-checkbox
            v-model="hasSpoiler"
            dense
            size="sm"
            color="amber-8"
            label="Marcar mensagem como spoiler"
            class="text-xs text-gray-500"
          />
        </div>
      </template>
    </div>

    <!-- Modal Novo Chat -->
    <q-dialog v-model="showChatModal" persistent backdrop-filter="blur(4px)">
      <q-card class="w-full max-w-sm bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-bold text-gray-900 m-0">Novo Chat</h3>
          <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
        </div>

        <div class="space-y-4">
          <div class="flex items-end gap-2.5">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Emoji
              </label>
              <q-btn
                flat
                no-caps
                class="rounded-xl h-10 px-3 text-lg bg-gray-100 border border-gray-200 hover:bg-gray-200"
              >
                <span>{{ chatForm.emoji }}</span>
                <q-menu class="rounded-2xl shadow-xl border border-gray-100 p-2">
                  <div class="grid grid-cols-5 gap-1">
                    <button
                      v-for="em in emojiOptions"
                      :key="em"
                      v-close-popup
                      type="button"
                      class="border-0 bg-transparent hover:bg-indigo-50 rounded-lg p-1.5 text-lg cursor-pointer"
                      @click="chatForm.emoji = em"
                    >
                      {{ em }}
                    </button>
                  </div>
                </q-menu>
              </q-btn>
            </div>

            <div class="flex-1">
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Nome do Chat *
              </label>
              <q-input v-model="chatForm.name" outlined dense bg-color="grey-1" placeholder="Ex: Discussão sem spoilers" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Descrição
            </label>
            <q-input
              v-model="chatForm.description"
              outlined
              dense
              type="textarea"
              rows="2"
              bg-color="grey-1"
              placeholder="Para que serve este chat?"
            />
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-5 pt-2 border-t border-gray-50">
          <q-btn flat no-caps label="Cancelar" class="text-xs text-gray-500" v-close-popup />
          <q-btn unelevated no-caps color="indigo-7" label="Criar Chat" class="rounded-xl px-4 text-xs font-bold" @click="createChat" />
        </div>
      </q-card>
    </q-dialog>

    <!-- Modal Nova Enquete -->
    <q-dialog v-model="showPollModal" persistent backdrop-filter="blur(4px)">
      <q-card class="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-bold text-gray-900 m-0">Nova Enquete</h3>
          <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Pergunta da Enquete *
            </label>
            <q-input
              v-model="pollForm.question"
              outlined
              dense
              bg-color="grey-1"
              placeholder="Ex: Qual será a próxima obra do clube?"
            />
          </div>

          <div class="bg-gray-50 border border-gray-100 rounded-xl p-3 space-y-2">
            <p class="text-[11px] font-bold text-gray-600 m-0">
              Buscar {{ clubType === 'BOOK' ? 'livro' : 'filme' }} para adicionar como opção
            </p>
            <div class="flex gap-2">
              <q-input
                v-model="mediaSearch"
                outlined
                dense
                bg-color="white"
                placeholder="Digite o título..."
                class="flex-1"
                @keyup.enter="searchMedia"
              />
              <q-btn unelevated no-caps color="indigo-7" label="Buscar" :loading="searchingMedia" class="rounded-xl text-xs" @click="searchMedia" />
            </div>

            <div v-if="mediaResults.length" class="max-h-44 overflow-y-auto divide-y divide-gray-100 bg-white rounded-lg border border-gray-100">
              <div
                v-for="m in mediaResults"
                :key="m.externalId"
                class="px-3 py-2 text-xs hover:bg-indigo-50 cursor-pointer flex items-center justify-between gap-2"
                @click="addMediaOption(m)"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <img
                    :src="m.cover || 'https://placehold.co/60x90/e5e7eb/6b7280?text=Capa'"
                    :alt="m.title"
                    class="w-7 h-10 object-cover rounded bg-gray-100 shrink-0"
                  />
                  <span class="truncate font-medium text-gray-800">{{ m.title }}</span>
                </div>
                <q-icon name="add_circle_outline" size="16px" class="text-indigo-600 shrink-0" />
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-gray-700">Opções ({{ pollForm.options.length }})</span>
              <q-btn flat no-caps dense icon="add" label="Opção manual" class="text-xs text-indigo-600" @click="pollForm.options.push({ label: '' })" />
            </div>

            <div v-for="(opt, idx) in pollForm.options" :key="idx" class="flex items-center gap-2">
              <q-input
                v-model="opt.label"
                outlined
                dense
                bg-color="grey-1"
                :placeholder="`Opção ${idx + 1}`"
                class="flex-1"
              />
              <q-btn
                v-if="pollForm.options.length > 2"
                flat
                round
                dense
                icon="close"
                size="xs"
                class="text-gray-400"
                @click="pollForm.options.splice(idx, 1)"
              />
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-5 pt-2 border-t border-gray-50">
          <q-btn flat no-caps label="Cancelar" class="text-xs text-gray-500" v-close-popup />
          <q-btn unelevated no-caps color="indigo-7" label="Criar Enquete" class="rounded-xl px-4 text-xs font-bold" @click="createPoll" />
        </div>
      </q-card>
    </q-dialog>
    <ModalConfirmacao
      v-model="showDeleteChatConfirm"
      title="Excluir este chat?"
      message="Todas as mensagens e enquetes deste chat serão removidas permanentemente."
      confirm-label="Sim, Excluir"
      @confirm="confirmDeleteChat"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useQuasar } from 'quasar';
import ModalConfirmacao from './ModalConfirmacao.vue';
import api from '../services/api';

const props = defineProps({
  clubId: { type: String, required: true },
  clubType: { type: String, required: true },
  chats: { type: Array, default: () => [] },
});

const emit = defineEmits(['refresh-club']);
const $q = useQuasar();

const selectedChatId = ref(null);
const chatDetails = ref(null);
const chatLoading = ref(false);
const messageText = ref('');
const hasSpoiler = ref(false);
const sendingMessage = ref(false);
const revealedSpoilers = ref({});

const showChatModal = ref(false);
const showDeleteChatConfirm = ref(false);
const chatForm = ref({ emoji: '💬', name: '', description: '' });
const emojiOptions = ['💬', '📚', '📖', '🎬', '🍿', '🔥', '🚨', '💡', '❤️', '😂', '🤔', '🎉', '⭐', '📝', '🎧'];

const showPollModal = ref(false);
const pollForm = ref({ question: '', options: [{ label: '' }, { label: '' }] });
const mediaSearch = ref('');
const mediaResults = ref([]);
const searchingMedia = ref(false);

const activeChat = computed(() =>
  props.chats.find((c) => c.id === selectedChatId.value) || null,
);

const loadChatDetails = async (chatId) => {
  if (!chatId) return;
  chatLoading.value = true;
  try {
    const res = await api.get(`/clubs/${props.clubId}/chats/${chatId}`);
    chatDetails.value = res.data;
  } finally {
    chatLoading.value = false;
  }
};

const selectChat = (chatId) => {
  selectedChatId.value = chatId;
  loadChatDetails(chatId);
};

onMounted(() => {
  if (props.chats.length > 0) {
    selectChat(props.chats[0].id);
  }
});

watch(
  () => props.chats,
  (list) => {
    if (list.length > 0 && !selectedChatId.value) {
      selectChat(list[0].id);
    }
  },
);

const sendMessage = async () => {
  if (!messageText.value.trim() || !selectedChatId.value || sendingMessage.value) return;
  sendingMessage.value = true;
  try {
    const res = await api.post(
      `/clubs/${props.clubId}/chats/${selectedChatId.value}/messages`,
      { content: messageText.value.trim(), hasSpoiler: hasSpoiler.value },
    );
    chatDetails.value?.messages.push(res.data);
    messageText.value = '';
    hasSpoiler.value = false;
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao enviar mensagem.',
    });
  } finally {
    sendingMessage.value = false;
  }
};

const createChat = async () => {
  if (!chatForm.value.name.trim()) return;
  try {
    const res = await api.post(`/clubs/${props.clubId}/chats`, chatForm.value);
    showChatModal.value = false;
    chatForm.value = { emoji: '💬', name: '', description: '' };
    emit('refresh-club');
    selectChat(res.data.id);
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao criar chat.',
    });
  }
};

const confirmDeleteChat = async () => {
  if (!selectedChatId.value) return;
  try {
    await api.delete(`/clubs/${props.clubId}/chats/${selectedChatId.value}`);
    showDeleteChatConfirm.value = false;
    selectedChatId.value = null;
    emit('refresh-club');
    $q.notify({ type: 'positive', message: 'Chat excluído.' });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao excluir chat.',
    });
  }
};

const getMediaCover = (media) => {
  if (!media?.posterPath) return 'https://placehold.co/60x90/e5e7eb/6b7280?text=Capa';
  if (media.type === 'MOVIE' && media.posterPath.startsWith('/')) {
    return `https://image.tmdb.org/t/p/w200${media.posterPath}`;
  }
  return media.posterPath.replace('http://', 'https://');
};

const searchMedia = async () => {
  if (!mediaSearch.value.trim()) return;
  searchingMedia.value = true;
  try {
    if (props.clubType === 'BOOK') {
      const res = await api.get('/books', { params: { search: mediaSearch.value.trim() } });
      mediaResults.value = (res.data || []).slice(0, 8).map((b) => ({
        externalId: b.googleBooksId || b.id,
        title: b.title,
        cover: (b.thumbnail || b.cover || '').replace('http://', 'https://') || null,
      }));
    } else {
      const res = await api.get('/movies', { params: { search: mediaSearch.value.trim() } });
      mediaResults.value = (res.data?.results || []).slice(0, 8).map((m) => ({
        externalId: String(m.id),
        title: m.title,
        cover: m.poster_path ? `https://image.tmdb.org/t/p/w200${m.poster_path}` : null,
      }));
    }
  } finally {
    searchingMedia.value = false;
  }
};

const addMediaOption = (media) => {
  const emptyIndex = pollForm.value.options.findIndex((o) => !o.label.trim());
  if (emptyIndex >= 0) {
    pollForm.value.options[emptyIndex] = { label: media.title, externalId: media.externalId };
  } else {
    pollForm.value.options.push({ label: media.title, externalId: media.externalId });
  }
};

const createPoll = async () => {
  try {
    await api.post(
      `/clubs/${props.clubId}/chats/${selectedChatId.value}/polls`,
      pollForm.value,
    );
    showPollModal.value = false;
    pollForm.value = { question: '', options: [{ label: '' }, { label: '' }] };
    mediaSearch.value = '';
    mediaResults.value = [];
    await loadChatDetails(selectedChatId.value);
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao criar enquete.',
    });
  }
};

const vote = async (pollId, optionId) => {
  try {
    await api.post(`/clubs/${props.clubId}/polls/${pollId}/vote`, { optionId });
    await loadChatDetails(selectedChatId.value);
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao votar.',
    });
  }
};

const formatDate = (date) => {
  if (!date) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};
</script>

