<template>
  <div class="mb-4">
    <q-btn
      flat
      no-caps
      dense
      icon="arrow_back"
      :label="label"
      class="text-xs font-semibold text-gray-500 hover:text-gray-800 rounded-lg px-2 py-1 transition-colors"
      @click="handleBack"
    />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const props = defineProps({
  label: {
    type: String,
    default: 'Voltar',
  },
  to: {
    type: String,
    default: '',
  },
});

const router = useRouter();

const handleBack = () => {
  if (props.to) {
    router.push(props.to);
    return;
  }

  router.back();
};
</script>

