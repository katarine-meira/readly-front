<template>
  <q-dialog v-model="isOpen" persistent backdrop-filter="blur(4px)">
    <q-card class="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
      
      <div class="flex items-center justify-between mb-5">
        <div>
          <h3 class="text-lg font-bold text-gray-900">
            {{ initialData ? 'Editar Lista' : 'Criar Nova Lista' }}
          </h3>
          <p class="text-xs text-gray-400 font-medium">Organize e compartilhe suas leituras</p>
        </div>
        <q-btn flat round dense icon="close" class="text-gray-400 hover:text-gray-600" v-close-popup />
      </div>

      <div class="space-y-4">
        
        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Título da Lista *
          </label>
          <q-input
            v-model="form.title"
            outlined
            dense
            bg-color="grey-1"
            placeholder="Ex: Favoritos de Ficção Científica"
            class="rounded-xl overflow-hidden custom-modal-input text-sm"
            :rules="[val => !!val || 'O título é obrigatório']"
            hide-bottom-space
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Descrição (Opcional)
          </label>
          <q-input
            v-model="form.description"
            outlined
            dense
            type="textarea"
            rows="3"
            bg-color="grey-1"
            placeholder="Do que se trata esta coleção de livros?"
            class="rounded-xl overflow-hidden custom-modal-input text-sm"
          />
        </div>

        <div class="bg-gray-50 border border-gray-100 rounded-xl p-3 flex items-center justify-between mt-2">
          <div class="flex items-center gap-2.5">
            <div class="bg-white p-2 rounded-lg border border-gray-100 text-gray-500 flex items-center justify-center">
              <q-icon
                :name="form.isPublic ? 'public' : 'lock_outline'"
                size="18px"
                :class="form.isPublic ? 'text-indigo-600' : 'text-gray-400'"
              />
            </div>
            <div>
              <p class="text-xs font-bold text-gray-800">
                {{ form.isPublic ? 'Lista Pública' : 'Lista Privada' }}
              </p>

              <p class="text-[11px] text-gray-400">
                {{
                  form.isPublic
                    ? 'Outros leitores poderão ver esta lista'
                    : 'Somente você poderá ver esta lista'
                }}
              </p>
            </div>
          </div>

          <q-toggle
            v-model="form.isPublic"
            color="indigo-6"
            keep-color
          />
        </div>

      </div>

      <div class="flex items-center justify-end gap-2 mt-6 pt-2 border-t border-gray-50">
        <q-btn
          flat
          no-caps
          label="Cancelar"
          class="text-xs font-semibold text-gray-500 hover:text-gray-700 px-4 py-2 rounded-xl"
          v-close-popup
        />
        <q-btn
          unelevated
          no-caps
          color="indigo-7"
          label="Salvar Lista"
          class="text-xs font-semibold rounded-xl px-5 py-2 hover:bg-indigo-8 transition-colors shadow-sm"
          @click="handleSubmit"
        />
      </div>

    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
  modelValue: Boolean,
  initialData: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['update:modelValue', 'save']);

// Controle de visibilidade do modal repassando pro componente pai
const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

// Estado inicial do formulário
const form = ref({
  title: '',
  description: '',
  isPublic: true
});

watch(isOpen, (open) => {
  if (!open) return;

  if (props.initialData) {
    form.value = {
      title: props.initialData.name || '',
      description: props.initialData.description || '',
      isPublic: props.initialData.visibility !== 'PRIVATE',
    };
  } else {
    form.value = {
      title: '',
      description: '',
      isPublic: true,
    };
  }
});

const handleSubmit = () => {
  const title = form.value.title.trim();
  const description = form.value.description.trim();

  if (!title) return;

  emit('save', {
    name: title,
    description: description || null,
    visibility: form.value.isPublic ? 'PUBLIC' : 'PRIVATE',
  });

  form.value = {
    title: '',
    description: '',
    isPublic: true,
  };

  isOpen.value = false;
};
</script>

<style scoped>
/* Mantém a consistência visual arredondada que o Quasar às vezes força */
:deep(.custom-modal-input .q-field__control) {
  border-radius: 12px !important;
  background-color: #f9fafb !important;
}
:deep(.custom-modal-input .q-field__border) {
  border-color: #f3f4f6 !important;
}
:deep(.custom-modal-input .q-field__control:hover .q-field__border) {
  border-color: #e5e7eb !important;
}
</style>