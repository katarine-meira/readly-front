<template>
  <div class="inline-flex flex-col items-start gap-1.5 select-none">
    <div
      class="inline-flex items-center gap-0.5"
      @mouseleave="hoverValue = null"
    >
      <div
        v-for="star in 5"
        :key="star"
        :data-star="star"
        class="relative inline-flex items-center justify-center"
        :class="readonly ? '' : 'cursor-pointer touch-none'"
        :style="{ width: `${pxSize}px`, height: `${pxSize}px` }"
        @mousemove="onMouseMove($event, star)"
        @click="onClick($event, star)"
        @touchstart.passive="onTouch($event, star)"
        @touchmove.prevent="onTouch($event, star)"
      >
        <svg
          viewBox="0 0 24 24"
          class="w-full h-full text-gray-200 fill-current"
        >
          <path
            d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
          />
        </svg>

        <div
          class="absolute inset-y-0 left-0 overflow-hidden pointer-events-none"
          :style="{ width: `${getStarFill(star)}%` }"
        >
          <svg
            viewBox="0 0 24 24"
            class="text-amber-400 fill-current"
            :style="{ width: `${pxSize}px`, height: `${pxSize}px` }"
          >
            <path
              d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
            />
          </svg>
        </div>
      </div>
    </div>

    <div v-if="!readonly && showTouchControls" class="flex items-center gap-1.5 sm:hidden">
      <button
        type="button"
        class="border-0 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold px-2 py-0.5 rounded-lg cursor-pointer"
        @click="stepValue(-0.25)"
      >
        -0,25
      </button>
      <span class="text-[11px] font-bold text-indigo-600 min-w-[34px] text-center">
        {{ Number(modelValue || 0).toFixed(2).replace('.', ',') }}
      </span>
      <button
        type="button"
        class="border-0 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold px-2 py-0.5 rounded-lg cursor-pointer"
        @click="stepValue(0.25)"
      >
        +0,25
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  modelValue: {
    type: Number,
    default: 0,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  size: {
    type: [Number, String],
    default: 16,
  },
  showTouchControls: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['update:modelValue']);

const hoverValue = ref(null);

const pxSize = computed(() => {
  if (typeof props.size === 'number') return props.size;
  const parsed = parseInt(String(props.size), 10);
  return Number.isNaN(parsed) ? 16 : parsed;
});

const displayValue = computed(() =>
  hoverValue.value !== null ? hoverValue.value : Number(props.modelValue || 0),
);

const getStarFill = (star) => {
  const diff = displayValue.value - (star - 1);
  if (diff <= 0) return 0;
  if (diff >= 1) return 100;
  return Math.round(diff * 100);
};

const calcQuarterValue = (clientX, rect, star) => {
  const ratio = Math.min(1, Math.max(0.01, (clientX - rect.left) / rect.width));
  const quarter = Math.ceil(ratio * 4) * 0.25;
  return Math.min(5, Math.max(0, Number(((star - 1) + quarter).toFixed(2))));
};

const onMouseMove = (event, star) => {
  if (props.readonly) return;
  const rect = event.currentTarget.getBoundingClientRect();
  hoverValue.value = calcQuarterValue(event.clientX, rect, star);
};

const onClick = (event, star) => {
  if (props.readonly) return;
  const rect = event.currentTarget.getBoundingClientRect();
  const val = calcQuarterValue(event.clientX, rect, star);
  emit('update:modelValue', val);
};

const onTouch = (event, star) => {
  if (props.readonly) return;
  const touch = event.touches?.[0];
  if (!touch) return;
  const el = document.elementFromPoint(touch.clientX, touch.clientY);
  const starEl = el?.closest?.('[data-star]') || event.currentTarget;
  const rect = starEl.getBoundingClientRect();
  const val = calcQuarterValue(touch.clientX, rect, star);
  emit('update:modelValue', val);
};

const stepValue = (delta) => {
  if (props.readonly) return;
  const next = Math.min(5, Math.max(0, Number((Number(props.modelValue || 0) + delta).toFixed(2))));
  emit('update:modelValue', next);
};
</script>
