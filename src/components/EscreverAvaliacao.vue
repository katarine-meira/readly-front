<template>
  <q-dialog v-model="isOpen" persistent backdrop-filter="blur(4px)">
    <q-card class="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
      
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-bold text-gray-900">
            {{ initialReview ? 'Editar Avaliação' : 'Sua Avaliação' }}
          </h3>
          <p class="text-xs text-gray-400 font-medium">O que você achou desta obra?</p>
        </div>
        <q-btn flat round dense icon="close" class="text-gray-400 hover:text-gray-600" v-close-popup />
      </div>

      <div class="flex gap-3 bg-gray-50/50 border border-gray-100/80 rounded-xl p-3 mb-4 items-center">
        <div class="w-20 aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden border border-gray-100 shrink-0 shadow-xs">
          <img :src="itemData.image" :alt="itemData.title" class="w-full h-full object-cover" />
        </div>
        
        <div class="flex-1 min-w-0">
          <h4 class="text-sm font-bold text-gray-900 truncate leading-tight mb-0.5">
            {{ itemData.title }}
          </h4>
          <p class="text-xs text-gray-400 font-medium truncate mb-2">
            {{ itemData.creator || itemData.type }}
          </p>
          
          <div class="flex flex-wrap gap-1">
            <span 
              v-for="tag in itemData.tags" 
              :key="tag"
              class="px-2 py-0.5 bg-indigo-50/60 text-indigo-600 text-[10px] font-bold rounded-md"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </div>

      <div class="space-y-4">
        
        <div class="flex flex-col items-center justify-center bg-gray-50/30 border border-gray-100 rounded-xl p-3 text-center">
          <p class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
            Sua Nota
          </p>
          <StarRating
            v-model="form.rating"
            :size="28"
            class="items-center"
          />
          <span class="text-[11px] font-bold text-indigo-600 mt-1 min-h-[1rem]">
            {{ Number(form.rating || 0).toFixed(2).replace('.', ',') }} — {{ ratingLabel }}
          </span>
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Sua Opinião (Opcional)
          </label>
          <q-input
            v-model="form.comment"
            outlined
            dense
            type="textarea"
            rows="4"
            bg-color="grey-1"
            placeholder="Escreva sua opinião sincera sobre a história, os personagens, o ritmo ou a direção..."
            class="rounded-xl overflow-hidden custom-modal-input text-sm"
          />
        </div>

      </div>

      <div class="flex items-center justify-end gap-2 mt-5 pt-2 border-t border-gray-50">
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
          label="Publicar Avaliação"
          class="text-xs font-semibold rounded-xl px-5 py-2 hover:bg-indigo-8 transition-colors shadow-sm"
          :disable="form.rating === 0"
          @click="handleSubmit"
        />
      </div>

    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import StarRating from './StarRating.vue';

const props = defineProps({
  modelValue: Boolean,
  // Nova Prop recebida da página pai contendo os dados do livro/filme atual
  itemData: {
    type: Object,
    required: true,
    default: () => ({ title: '', image: '', tags: [], type: 'book' })
  },
  initialReview: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:modelValue', 'save']);

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const form = ref({
  rating: 0,
  comment: ''
});

watch(isOpen, (open) => {
  if (!open) return;

  if (props.initialReview) {
    form.value = {
      rating: Number(props.initialReview.rating || 0),
      comment: props.initialReview.comment === 'Sem comentário.' ? '' : (props.initialReview.comment || '')
    };
  } else {
    form.value = { rating: 0, comment: '' };
  }
});

const ratingLabel = computed(() => {
  const val = Number(form.value.rating || 0);
  if (!val) return 'Selecione uma nota';
  if (val <= 1.25) return 'Odiei';
  if (val <= 2.25) return 'Não gostei';
  if (val <= 3.25) return 'Razoável';
  if (val <= 4.25) return 'Gostei muito';
  return 'Excelente, obra-prima!';
});

const handleSubmit = () => {
  if (form.value.rating === 0) return;
  
  emit('save', {
    rating: form.value.rating,
    comment: form.value.comment,
    date: new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
  });
  
  form.value = { rating: 0, comment: '' };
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
:deep(.custom-modal-input .q-field__control:hover .q-field__border) {
  border-color: #e5e7eb !important;
}
</style>