<template>
  <aside class="flex flex-col gap-5 sticky top-20">
    <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <h2 class="text-base font-bold text-gray-900 mb-3 px-2">
        Minhas Estantes
      </h2>

      <nav class="flex flex-col gap-0.5">
        <q-btn
          flat
          no-caps
          align="left"
          icon="star_border"
          label="Quero Ler / Assistir"
          :class="shelfClass('/QueroLer')"
          @click="router.push('/QueroLer')"
        />

        <q-btn
          flat
          no-caps
          align="left"
          icon="menu_book"
          label="Lendo"
          :class="shelfClass('/Lendo')"
          @click="router.push('/Lendo')"
        />

        <q-btn
          flat
          no-caps
          align="left"
          icon="check_circle_outline"
          label="Concluídos"
          :class="shelfClass('/Concluido')"
          @click="router.push('/Concluido')"
        />

        <q-btn
          flat
          no-caps
          align="left"
          icon="bookmark_add"
          label="Favoritos"
          :class="shelfClass('/Favoritos')"
          @click="router.push('/Favoritos')"
        />

        <q-btn
          flat
          no-caps
          align="left"
          icon="format_list_bulleted"
          label="Minhas Listas"
          :class="shelfClass('/MinhasListas')"
          @click="router.push('/MinhasListas')"
        />

        <q-btn
          flat
          no-caps
          align="left"
          icon="groups"
          label="Clubes"
          :class="shelfClass('/clubes')"
          @click="router.push('/clubes')"
        />
      </nav>
    </div>

    <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <div class="flex items-center justify-between gap-2 mb-3 px-1">
        <h2 class="text-base font-bold text-gray-900">
          {{ goalTitle }}
        </h2>

        <q-btn
          v-if="readingGoal"
          flat
          round
          dense
          icon="edit"
          size="xs"
          class="text-gray-400 hover:text-indigo-600"
          @click="openGoalModal"
        />
      </div>

      <template v-if="readingGoal">
        <div class="flex justify-between text-xs text-gray-500 mb-1.5 px-1">
          <span>Livros lidos</span>
          <span class="font-bold text-gray-800">
            {{ readingGoal.completed }} / {{ readingGoal.target }}
          </span>
        </div>

        <q-linear-progress
          :value="readingGoal.target > 0 ? Math.min(1, readingGoal.completed / readingGoal.target) : 0"
          color="purple"
          class="rounded-full h-2 mb-2"
        />

        <p class="text-xs text-gray-400 px-1">
          Você completou {{ readingGoal.percentage }}% da sua meta!
        </p>
      </template>

      <template v-else>
        <p class="text-xs text-gray-500 mb-3 px-1 leading-relaxed">
          Defina quantos livros você quer ler neste mês ou ano e acompanhe seu progresso.
        </p>

        <q-btn
          unelevated
          no-caps
          color="indigo-7"
          icon="flag"
          label="Definir meta de leitura"
          class="w-full rounded-xl text-xs font-bold h-9"
          @click="openGoalModal"
        />
      </template>
    </div>

    <q-dialog v-model="showGoalModal" persistent backdrop-filter="blur(4px)">
      <q-card class="w-full max-w-sm bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-gray-900">Desafio de Leitura</h3>
            <p class="text-xs text-gray-400 font-medium">Defina sua meta anual ou mensal</p>
          </div>
          <q-btn flat round dense icon="close" class="text-gray-400 hover:text-gray-600" v-close-popup />
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Período
            </label>
            <q-btn-toggle
              v-model="goalForm.period"
              spread
              no-caps
              unelevated
              toggle-color="indigo-7"
              color="grey-2"
              text-color="grey-8"
              class="rounded-xl text-xs font-bold"
              :options="[
                { label: 'Anual', value: 'year' },
                { label: 'Mensal', value: 'month' },
              ]"
            />
          </div>

          <div class="grid gap-3" :class="goalForm.period === 'month' ? 'grid-cols-2' : 'grid-cols-1'">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Ano
              </label>
              <q-input
                v-model.number="goalForm.year"
                type="number"
                outlined
                dense
                bg-color="grey-1"
                :min="currentYear"
              />
            </div>

            <div v-if="goalForm.period === 'month'">
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Mês
              </label>
              <q-select
                v-model="goalForm.month"
                outlined
                dense
                emit-value
                map-options
                bg-color="grey-1"
                :options="monthOptions"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Quantidade de livros
            </label>
            <q-input
              v-model.number="goalForm.target"
              type="number"
              outlined
              dense
              bg-color="grey-1"
              min="1"
              placeholder="Ex: 12"
            />
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 mt-5 pt-2 border-t border-gray-50">
          <q-btn
            flat
            no-caps
            label="Cancelar"
            class="text-xs font-semibold text-gray-500 px-4 py-2 rounded-xl"
            v-close-popup
          />
          <q-btn
            unelevated
            no-caps
            color="indigo-7"
            label="Salvar Meta"
            :loading="savingGoal"
            class="text-xs font-semibold rounded-xl px-5 py-2"
            @click="saveGoal"
          />
        </div>
      </q-card>
    </q-dialog>
  </aside>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import api from '../services/api';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();

const shelfClass = (path) =>
  route.path === path
    ? 'w-full text-indigo-600 bg-indigo-50 font-semibold text-sm rounded-lg'
    : 'w-full text-gray-700 hover:bg-gray-50 text-sm rounded-lg';

const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = now.getMonth() + 1;

const readingGoal = ref(null);
const showGoalModal = ref(false);
const savingGoal = ref(false);

const goalForm = ref({
  period: 'year',
  year: currentYear,
  month: currentMonth,
  target: 12,
});

const monthOptions = [
  { label: 'Janeiro', value: 1 },
  { label: 'Fevereiro', value: 2 },
  { label: 'Março', value: 3 },
  { label: 'Abril', value: 4 },
  { label: 'Maio', value: 5 },
  { label: 'Junho', value: 6 },
  { label: 'Julho', value: 7 },
  { label: 'Agosto', value: 8 },
  { label: 'Setembro', value: 9 },
  { label: 'Outubro', value: 10 },
  { label: 'Novembro', value: 11 },
  { label: 'Dezembro', value: 12 },
];

const goalTitle = computed(() => {
  if (!readingGoal.value) return 'Desafio de Leitura';

  if (readingGoal.value.month) {
    const monthLabel =
      monthOptions.find((m) => m.value === readingGoal.value.month)?.label || '';
    return `Meta de ${monthLabel} ${readingGoal.value.year}`;
  }

  return `Desafio de Leitura ${readingGoal.value.year}`;
});

const loadReadingGoal = async () => {
  try {
    const response = await api.get('/users/me/reading-goal');
    readingGoal.value = response.data?.goal || null;
  } catch {
    readingGoal.value = null;
  }
};

onMounted(() => {
  loadReadingGoal();
});

const openGoalModal = () => {
  if (readingGoal.value) {
    goalForm.value = {
      period: readingGoal.value.month ? 'month' : 'year',
      year: readingGoal.value.year,
      month: readingGoal.value.month || currentMonth,
      target: readingGoal.value.target,
    };
  } else {
    goalForm.value = {
      period: 'year',
      year: currentYear,
      month: currentMonth,
      target: 12,
    };
  }

  showGoalModal.value = true;
};

const saveGoal = async () => {
  if (!goalForm.value.target || goalForm.value.target < 1) {
    $q.notify({
      type: 'negative',
      message: 'Informe uma quantidade válida de livros.',
    });
    return;
  }

  savingGoal.value = true;

  try {
    const response = await api.patch('/users/me/reading-goal', {
      year: goalForm.value.year,
      month: goalForm.value.period === 'month' ? goalForm.value.month : null,
      target: goalForm.value.target,
    });

    readingGoal.value = response.data?.goal || null;
    showGoalModal.value = false;

    $q.notify({
      type: 'positive',
      message: 'Meta de leitura salva com sucesso!',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.error || 'Erro ao salvar meta de leitura.',
    });
  } finally {
    savingGoal.value = false;
  }
};
</script>
