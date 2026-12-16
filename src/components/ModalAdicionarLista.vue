<template>
  <q-dialog v-model="isOpen" persistent backdrop-filter="blur(4px)">
    <q-card class="w-full max-w-sm bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
      <div class="flex items-center justify-between mb-5">
        <div>
          <h3 class="text-lg font-bold text-gray-900">
            Adicionar à Lista
          </h3>

          <p class="text-xs text-gray-400 font-medium">
            Escolha uma lista para salvar este {{ mediaLabel }}
          </p>
        </div>

        <q-btn
          flat
          round
          dense
          icon="close"
          class="text-gray-400 hover:text-gray-600"
          @click="closeModal"
        />
      </div>

      <div v-if="listsLoading" class="space-y-3">
        <q-skeleton type="text" width="80%" />
        <q-skeleton height="42px" class="rounded-xl" />
      </div>

      <div
        v-else-if="userLists.length === 0"
        class="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-5 text-center"
      >
        <q-icon name="format_list_bulleted" size="34px" class="text-gray-300 mb-2" />

        <p class="text-sm font-semibold text-gray-700">
          Você ainda não criou listas.
        </p>

        <p class="text-xs text-gray-500 mt-1 mb-4">
          Crie uma lista antes de adicionar itens.
        </p>

        <q-btn
          no-caps
          unelevated
          color="indigo-7"
          icon="add"
          label="Criar lista"
          class="rounded-xl text-xs font-semibold px-4"
          @click="goToCreateList"
        />
      </div>

      <div v-else class="space-y-4">
        <q-select
          v-model="selectedListId"
          :options="listOptions"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          outlined
          dense
          bg-color="grey-1"
          label="Selecione uma lista"
          class="rounded-xl overflow-hidden custom-modal-input text-sm"
        />

        <div
          v-if="selectedList"
          class="bg-gray-50 border border-gray-100 rounded-xl p-3"
        >
          <div class="flex  gap-2 mb-1">
            <q-icon
              :name="selectedList.visibility === 'PUBLIC' ? 'public' : 'lock'"
              size="16px"
              class="text-gray-400"
            />
            <div>
                <p class="text-xs font-bold text-gray-800">
                    {{ selectedList.name }}
                </p>
                <p class="text-[11px] text-gray-400">
                    {{ selectedList.description || 'Sem descrição.' }}
                </p>
            </div>
          </div>

          
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 mt-6 pt-2 border-t border-gray-50">
        <q-btn
          flat
          no-caps
          icon="add"
          label="Criar nova lista"
          class="text-xs font-semibold text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-xl"
          @click="goToCreateList"
        />

        <div class="flex items-center gap-2">
          <q-btn
            flat
            no-caps
            label="Cancelar"
            class="text-xs font-semibold text-gray-500 hover:text-gray-700 px-4 py-2 rounded-xl"
            @click="closeModal"
          />

          <q-btn
            unelevated
            no-caps
            color="indigo-7"
            label="Adicionar"
            class="text-xs font-semibold rounded-xl px-5 py-2 hover:bg-indigo-8 transition-colors shadow-sm"
            :disable="!selectedListId || userLists.length === 0"
            :loading="addingToList"
            @click="addItemToList"
          />
        </div>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useQuasar } from 'quasar';
import { useRouter } from 'vue-router';
import api from '../services/api';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  mediaId: {
    type: String,
    default: null,
  },
  mediaKind: {
    type: String,
    default: 'BOOK',
  },
  itemTitle: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:modelValue', 'added']);

const $q = useQuasar();
const router = useRouter();

const userLists = ref([]);
const selectedListId = ref(null);
const listsLoading = ref(false);
const addingToList = ref(false);

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const mediaLabel = computed(() => {
  return props.mediaKind === 'BOOK' ? 'livro' : 'filme';
});

const listOptions = computed(() => {
  return userLists.value.map((list) => ({
    label: list.name,
    value: list.id,
  }));
});

const selectedList = computed(() => {
  return userLists.value.find((list) => list.id === selectedListId.value);
});

watch(
  () => props.modelValue,
  (opened) => {
    if (opened) {
      selectedListId.value = null;
      loadUserLists();
    }
  }
);

const loadUserLists = async () => {
  listsLoading.value = true;

  try {
    const response = await api.get('/lists/me');

    userLists.value = response.data || [];

    if (userLists.value.length > 0) {
      selectedListId.value = userLists.value[0].id;
    }
  } catch (error) {
    userLists.value = [];

    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao carregar suas listas.',
    });
  } finally {
    listsLoading.value = false;
  }
};

const addItemToList = async () => {
  if (!props.mediaId || !selectedListId.value) return;

  addingToList.value = true;

  try {
    await api.post(`/lists/${selectedListId.value}/items`, {
      mediaId: props.mediaId,
    });

    $q.notify({
      type: 'positive',
      message: `${props.mediaKind === 'BOOK' ? 'Livro' : 'Filme'} adicionado à lista!`,
    });

    emit('added', {
      listId: selectedListId.value,
      mediaId: props.mediaId,
      itemTitle: props.itemTitle,
    });

    closeModal();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao adicionar item à lista.',
    });
  } finally {
    addingToList.value = false;
  }
};

const goToCreateList = () => {
  closeModal();
  router.push('/MinhasListas?criar=1');
};

const closeModal = () => {
  selectedListId.value = null;
  isOpen.value = false;
};
</script>

<style scoped>
:deep(.custom-modal-input .q-field__control) {
  border-radius: 12px !important;
  background-color: #f9fafb !important;
}

:deep(.custom-modal-input .q-field__border) {
  border-color: #f3f4f6 !important;
}
</style>