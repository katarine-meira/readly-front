<template>
  <q-dialog v-model="isOpen" persistent backdrop-filter="blur(4px)">
    <q-card class="w-full max-w-sm bg-white border border-gray-100 rounded-2xl p-6 shadow-2xl flex flex-col">
      <div class="flex flex-col items-center text-center pb-2">
        <div
          class="w-12 h-12 rounded-2xl border flex items-center justify-center mb-4 shadow-xs"
          :class="iconBgClass"
        >
          <q-icon :name="icon" size="24px" :class="iconColorClass" />
        </div>

        <h3 class="text-base font-bold text-gray-900 leading-tight">
          {{ title }}
        </h3>

        <p v-if="message" class="text-xs text-gray-400 font-medium mt-2 leading-relaxed max-w-xs">
          {{ message }}
        </p>
      </div>

      <div class="flex items-center justify-end gap-2 pt-3 border-t border-gray-50">
        <q-btn
          flat
          no-caps
          label="Cancelar"
          class="h-9 px-4 text-xs font-semibold text-gray-500 hover:text-gray-700 rounded-xl transition-colors"
          v-close-popup
        />

        <q-btn
          unelevated
          no-caps
          :color="confirmColor"
          :label="confirmLabel"
          :loading="loading"
          class="h-9 px-5 text-xs font-semibold rounded-xl transition-colors shadow-sm"
          @click="emit('confirm')"
        />
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  modelValue: Boolean,
  title: {
    type: String,
    default: 'Confirmar ação?',
  },
  message: {
    type: String,
    default: '',
  },
  icon: {
    type: String,
    default: 'delete_outline',
  },
  confirmLabel: {
    type: String,
    default: 'Confirmar',
  },
  confirmColor: {
    type: String,
    default: 'red-5',
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue', 'confirm']);

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const isDanger = computed(() => props.confirmColor.startsWith('red'));

const iconBgClass = computed(() =>
  isDanger.value
    ? 'bg-red-50 border-red-100'
    : 'bg-indigo-50 border-indigo-100',
);

const iconColorClass = computed(() =>
  isDanger.value ? 'text-red-500' : 'text-indigo-600',
);
</script>

