<template>
  <q-dialog v-model="isOpen" persistent backdrop-filter="blur(4px)">
    <q-card class="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
      
      <div class="flex items-center justify-between mb-5">
        <div>
          <h3 class="text-lg font-bold text-gray-900">Editar Perfil</h3>
          <p class="text-xs text-gray-400 font-medium">Atualize suas informações pessoais</p>
        </div>
        <q-btn flat round dense icon="close" class="text-gray-400 hover:text-gray-600" v-close-popup />
      </div>

      <div class="space-y-4">
        
        <div class="flex flex-col items-center justify-center py-2">
          <div class="relative group cursor-pointer">
            <q-avatar size="72px" color="indigo-1" text-color="indigo-7" class="border border-indigo-100 shadow-sm text-2xl font-bold">
              <img v-if="form.avatar" :src="form.avatar" alt="Foto de Perfil" />
              <span v-else>{{ (form.name || 'U').charAt(0).toUpperCase() }}</span>
            </q-avatar>
            <div class="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <q-icon name="photo_camera" size="20px" class="text-white" />
            </div>
          </div>
          <q-btn 
            flat 
            no-caps 
            label="Alterar foto de perfil" 
            class="text-xs font-bold text-indigo-600 hover:text-indigo-700 mt-2 p-0 min-h-0" 
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
            Nome
          </label>
          <q-input
            v-model="form.name"
            outlined
            dense
            bg-color="grey-1"
            placeholder="Seu nome de exibição"
            class="rounded-xl overflow-hidden custom-profile-input text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
            Nome de usuário
          </label>
          <q-input
            v-model="form.username"
            outlined
            dense
            bg-color="grey-1"
            placeholder="seu_usuario"
            class="rounded-xl overflow-hidden custom-profile-input text-sm"
          >
            <template v-slot:prepend>
              <span class="text-gray-400 text-sm pl-1 pr-0 font-medium">@</span>
            </template>
          </q-input>
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
            Bio
          </label>
          <q-input
            v-model="form.bio"
            outlined
            dense
            type="textarea"
            rows="3"
            bg-color="grey-1"
            placeholder="Conte um pouco sobre suas leituras e gostos cinematográficos..."
            class="rounded-xl overflow-hidden custom-profile-input text-sm"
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
          label="Salvar Alterações"
          class="text-xs font-semibold rounded-xl px-5 py-2 hover:bg-indigo-8 transition-colors shadow-sm"
          :disable="!form.name || !form.username"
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
  // Recebe os dados atuais do perfil para preencher os campos inicialmente
  profileData: {
    type: Object,
    required: true,
    default: () => ({ name: '', username: '', bio: '', avatar: '' })
  }
});

const emit = defineEmits(['update:modelValue', 'save']);

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

// Estado do formulário
const form = ref({
  name: '',
  username: '',
  bio: '',
  avatar: ''
});

// Sincroniza os dados iniciais do formulário sempre que o modal abrir
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    form.value = { ...props.profileData };
  }
});

const handleSubmit = () => {
  if (!form.value.name || !form.value.username) return;
  
  // Envia os dados atualizados para o componente pai
  emit('save', { ...form.value });
  isOpen.value = false;
};
</script>

<style scoped>
:deep(.custom-profile-input .q-field__control) {
  border-radius: 12px !important;
  background-color: #f9fafb !important;
}
:deep(.custom-profile-input .q-field__border) {
  border-color: #f3f4f6 !important;
}
:deep(.custom-profile-input .q-field__control:hover .q-field__border) {
  border-color: #e5e7eb !important;
}
</style>