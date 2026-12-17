<template>
  <div class="space-y-5">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-base font-bold text-gray-900 m-0">
        {{ clubType === 'BOOK' ? 'Ciclos de Leitura' : 'Ciclos de Exibição' }}
      </h2>

      <q-btn v-if="isModerator" unelevated no-caps color="indigo-7" icon="add"
        :label="clubType === 'BOOK' ? 'Adicionar Livro' : 'Adicionar Filme'"
        class="rounded-xl px-4 py-1.5 text-xs font-bold" @click="openCreateCycleModal" />
    </div>

    <div v-if="cycles.length === 0" class="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm">
      <q-icon :name="clubType === 'BOOK' ? 'auto_stories' : 'movie'" size="40px" class="text-gray-300 mb-2" />
      <p class="text-sm font-semibold text-gray-700 m-0">
        Nenhum ciclo criado ainda
      </p>
      <p class="text-xs text-gray-500 mt-1 m-0">
        <span v-if="isModerator">Adicione uma obra para iniciar o primeiro ciclo do clube.</span>
        <span v-else>Aguarde o moderador iniciar um ciclo.</span>
      </p>
    </div>

    <div v-for="cycle in cycles" :key="cycle.id"
      class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-4">
      <!-- Aviso de prazo atingido (sem encerrar automaticamente) -->
      <div v-if="cycle.deadlineReached"
        class="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-xs font-semibold text-amber-800">
          <q-icon name="schedule" size="18px" />
          <span>O prazo previsto deste ciclo foi atingido. Você pode prorrogar ou encerrar.</span>
        </div>
        <div v-if="isModerator" class="flex items-center gap-2 shrink-0">
          <q-btn flat no-caps dense label="Prorrogar" class="text-xs font-bold text-amber-900"
            @click="openEditCycleModal(cycle)" />
          <q-btn v-if="cycle.hasStarted" unelevated no-caps dense color="indigo-7" label="Encerrar"
            class="rounded-lg px-3 text-xs font-bold" @click="askCloseCycle(cycle)" />
        </div>
      </div>

      <!-- Cabeçalho do ciclo -->
      <div class="flex flex-col sm:flex-row gap-4">
        <img :src="getMediaCover(cycle.media)" :alt="cycle.media?.title"
          class="w-20 h-28 object-cover rounded-xl bg-gray-100 shrink-0 cursor-pointer"
          @click="goToMedia(cycle.media)" />

        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <div class="flex items-center gap-2 flex-wrap mb-1">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold" :class="cycle.status === 'CLOSED'
                  ? 'bg-gray-100 text-gray-600'
                  : cycle.hasStarted
                    ? 'bg-green-50 text-green-700'
                    : 'bg-amber-50 text-amber-700'
                  ">
                  {{
                    cycle.status === 'CLOSED'
                      ? 'Encerrado'
                      : cycle.hasStarted
                        ? 'Em andamento'
                        : 'Agendado'
                  }}
                </span>
                <span class="text-[11px] text-gray-400">
                  {{ cycle.durationDays }} dias
                </span>
              </div>

              <h3 class="text-base font-bold text-gray-900 m-0 cursor-pointer hover:underline"
                @click="goToMedia(cycle.media)">
                {{ cycle.media?.title }}
              </h3>
            </div>

            <div v-if="isModerator" class="flex items-center gap-1.5 flex-wrap">
              <q-btn outline no-caps dense color="grey-7" icon="edit_calendar" label="Datas"
                class="rounded-xl px-2.5 text-[11px] font-bold" @click="openEditCycleModal(cycle)" />
              <q-btn v-if="cycle.status === 'ACTIVE' && cycle.hasStarted" unelevated no-caps dense color="indigo-7"
                icon="check_circle" :label="clubType === 'BOOK' ? 'Marcar Lido / Encerrar' : 'Encerrar Ciclo'"
                class="rounded-xl px-3 text-[11px] font-bold" @click="askCloseCycle(cycle)" />
              <q-btn outline no-caps dense color="red-5" icon="delete_outline" class="rounded-xl px-2 text-[11px]"
                @click="askDeleteCycle(cycle)" />
            </div>
          </div>

          <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 mt-2">
            <span>Início: <strong class="text-gray-800">{{ formatDate(cycle.startDate) }}</strong></span>
            <span>Previsão: <strong class="text-gray-800">{{ formatDate(cycle.expectedEndDate) }}</strong></span>
            <span v-if="clubType === 'MOVIE' && cycle.sessionDate">
              Sessão sugerida: <strong class="text-amber-700">{{ formatDate(cycle.sessionDate) }}</strong>
            </span>
            <span v-if="cycle.actualEndDate">
              Encerrado em: <strong class="text-gray-800">{{ formatDate(cycle.actualEndDate) }}</strong>
            </span>
          </div>
        </div>
      </div>

      <!-- Marcos de leitura / Etapas de discussão -->
      <div class="border-t border-gray-100 pt-3">
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="text-xs font-bold text-gray-800">
            {{ clubType === 'BOOK' ? 'Marcos de Leitura' : 'Etapas de Discussão' }}
          </span>
          <q-btn v-if="isModerator && cycle.status === 'ACTIVE'" flat no-caps dense icon="add"
            :label="clubType === 'BOOK' ? 'Adicionar marco' : 'Adicionar etapa'"
            class="text-xs font-semibold text-indigo-600" @click="openMilestoneModal(cycle)" />
        </div>

        <div v-if="!cycle.milestones?.length" class="text-xs text-gray-400">
          {{ clubType === 'BOOK' ? 'Nenhum marco definido.' : 'Nenhuma etapa definida.' }}
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div v-for="m in cycle.milestones" :key="m.id"
            class="bg-gray-50 border border-gray-100 rounded-xl p-3 flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="text-xs font-bold text-gray-900 m-0">{{ m.title }}</p>
              <p v-if="m.targetPart" class="text-[11px] text-indigo-600 font-semibold m-0 mt-0.5">{{ m.targetPart }}</p>
              <p v-if="m.description" class="text-[11px] text-gray-500 m-0 mt-0.5">{{ m.description }}</p>
              <p v-if="m.expectedDate" class="text-[10px] text-gray-400 m-0 mt-1">Previsão: {{
                formatDate(m.expectedDate) }}</p>
            </div>
            <div v-if="isModerator && cycle.status === 'ACTIVE'" class="flex items-center gap-0.5 shrink-0">
              <q-btn flat round dense icon="edit" size="xs" class="text-gray-400 hover:text-indigo-600"
                @click="openMilestoneModal(cycle, m)" />
              <q-btn flat round dense icon="delete_outline" size="xs" class="text-gray-400 hover:text-red-500"
                @click="deleteMilestone(cycle.id, m.id)" />
            </div>
          </div>
        </div>
      </div>

      <!-- Avaliações do ciclo (liberadas após encerramento) -->
      <div v-if="cycle.status === 'CLOSED'" class="border-t border-gray-100 pt-5 mt-2 space-y-8">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 class="text-sm font-bold text-gray-900 m-0">Avaliações do Ciclo</h4>
            <p class="text-xs text-gray-500 m-0 mt-1">
              {{ cycle.stats?.evaluationsCount || 0 }} avaliações enviadas
              <template v-if="cycle.stats?.evaluationsCount > 0">
                <template v-if="cycle.evaluationMode !== 'CATEGORIES'">
                  • Nota geral: <strong class="text-amber-600">{{ formatRating(cycle.stats.averageOverall) }}</strong>
                </template>
              </template>
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <q-btn v-if="isModerator" outline round dense color="grey-7" icon="settings" class="rounded-xl"
              @click="openEvalSettingsModal(cycle)">
              <q-tooltip>Configurar avaliação e categorias</q-tooltip>
            </q-btn>

            <q-btn unelevated no-caps color="indigo-7" icon="star"
              :label="getMyEvaluation(cycle) ? 'Editar minha avaliação' : 'Avaliar obra'"
              class="rounded-xl px-4 text-xs font-bold" @click="openEvaluationModal(cycle)" />
          </div>
        </div>

        <!-- Médias por categoria -->
        <div v-if="
          cycle.evaluationMode !== 'OVERALL' &&
          cycle.stats?.evaluationsCount > 0 &&
          Object.keys(cycle.stats?.categoryAverages || {}).length
        " class="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-4 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
            <span class="font-bold text-indigo-900">Médias por Categoria</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            <div v-for="(avg, cat) in cycle.stats.categoryAverages" :key="cat"
              class="bg-white rounded-xl px-3 py-2 flex items-center justify-between text-xs border border-indigo-100/70 shadow-2xs">
              <span class="text-gray-700 font-medium truncate">{{ cat }}</span>
              <span class="font-bold text-amber-600 ml-2 shrink-0">{{ formatRating(avg) }}</span>
            </div>
          </div>
          <div class="flex flex-col sm:flex-row sm:items-center justify-end gap-1 text-xs">
            <span class="font-bold text-indigo-900">
              Média geral por categorias: {{ formatRating(cycle.stats.averageCategoriesOverall) }}
            </span>
          </div>
        </div>

        <!-- Lista de avaliações individuais -->
        <div v-if="cycle.evaluations?.length" class="divide-y divide-gray-100 space-y-3">
          <div v-for="ev in cycle.evaluations" :key="ev.id" class="pt-3 first:pt-0 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <q-avatar size="24px" color="indigo-1" text-color="indigo-7" class="text-[10px] font-bold">
                  <img v-if="ev.user?.avatar" :src="ev.user.avatar" :alt="ev.user.name" />
                  <span v-else>{{ (ev.user?.name || 'U').charAt(0).toUpperCase() }}</span>
                </q-avatar>
                <span class="text-xs font-bold text-gray-900">{{ ev.user?.name }}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <StarRating :model-value="Number(ev.overallRating)" readonly :size="14" />
                <span class="text-xs font-bold text-amber-600">{{ formatRating(ev.overallRating) }}</span>
              </div>
            </div>

            <div v-if="ev.categoryScores && Object.keys(ev.categoryScores).length" class="flex flex-wrap gap-1.5 pl-8">
              <span v-for="(score, cat) in ev.categoryScores" :key="cat"
                class="px-2 py-0.5 rounded-md bg-gray-100 text-[10px] font-semibold text-gray-600">
                {{ cat }}: {{ formatRating(score) }}
              </span>
            </div>

            <p v-if="ev.reviewContent" class="text-xs text-gray-600 m-0 pl-8 leading-relaxed">
              {{ ev.reviewContent }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Criar Ciclo -->
    <q-dialog v-model="showCreateCycleModal" persistent backdrop-filter="blur(4px)">
      <q-card
        class="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-bold text-gray-900 m-0">
            {{ clubType === 'BOOK' ? 'Novo Ciclo de Leitura' : 'Novo Ciclo de Exibição' }}
          </h3>
          <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
        </div>

        <div class="space-y-4">
          <div class="bg-gray-50 border border-gray-100 rounded-xl p-3 space-y-2">
            <label class="block text-xs font-bold text-gray-700">
              Selecionar {{ clubType === 'BOOK' ? 'Livro' : 'Filme' }} *
            </label>
            <div class="flex gap-2">
              <q-input v-model="mediaSearch" outlined dense bg-color="grey-1" placeholder="Buscar título..."
                class="flex-1" @keyup.enter="searchMedia" />
              <q-btn unelevated no-caps color="indigo-7" label="Buscar" :loading="searchingMedia"
                class="rounded-xl text-xs" @click="searchMedia" />
            </div>

            <div v-if="selectedMedia"
              class="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <img :src="selectedMedia.cover || 'https://placehold.co/60x90/e5e7eb/6b7280?text=Capa'"
                  :alt="selectedMedia.title" class="w-7 h-10 object-cover rounded shrink-0" />
                <span class="truncate">{{ selectedMedia.title }}</span>
              </div>
              <q-btn flat round dense icon="close" size="xs" @click="selectedMedia = null" />
            </div>

            <div v-else-if="mediaResults.length"
              class="max-h-44 overflow-y-auto divide-y divide-gray-100 bg-white rounded-lg border border-gray-100">
              <div v-for="m in mediaResults" :key="m.externalId"
                class="px-3 py-2 text-xs hover:bg-indigo-50 cursor-pointer flex items-center justify-between gap-2"
                @click="selectedMedia = m">
                <div class="flex items-center gap-2.5 min-w-0">
                  <img :src="m.cover || 'https://placehold.co/60x90/e5e7eb/6b7280?text=Capa'" :alt="m.title"
                    class="w-7 h-10 object-cover rounded bg-gray-100 shrink-0" />
                  <span class="truncate font-medium text-gray-800">{{ m.title }}</span>
                </div>
                <q-icon name="check" size="14px" class="text-indigo-600 shrink-0" />
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Data de Início *
              </label>
              <q-input v-model="cycleForm.startDate" type="date" outlined dense bg-color="grey-1" />
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Duração (dias)
              </label>
              <q-input v-model.number="cycleForm.durationDays" type="number" outlined dense bg-color="grey-1" min="1" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Encerramento Previsto
            </label>
            <q-input v-model="cycleForm.expectedEndDate" type="date" outlined dense bg-color="grey-1" />
          </div>

          <div v-if="clubType === 'MOVIE'">
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Data da Sessão (Opcional)
            </label>
            <q-input v-model="cycleForm.sessionDate" type="date" outlined dense bg-color="grey-1" />
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-5 pt-2 border-t border-gray-50">
          <q-btn flat no-caps label="Cancelar" class="text-xs text-gray-500" v-close-popup />
          <q-btn unelevated no-caps color="indigo-7" label="Iniciar Ciclo" :loading="savingCycle"
            class="rounded-xl px-4 text-xs font-bold" @click="createCycle" />
        </div>
      </q-card>
    </q-dialog>

    <!-- Modal Editar Datas do Ciclo -->
    <q-dialog v-model="showEditCycleModal" persistent backdrop-filter="blur(4px)">
      <q-card class="w-full max-w-sm bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-bold text-gray-900 m-0">Editar Datas do Ciclo</h3>
          <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
        </div>

        <div class="space-y-4">
          <template v-if="editingCycleStatus !== 'CLOSED'">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Data de Início
              </label>
              <q-input v-model="editCycleForm.startDate" type="date" outlined dense bg-color="grey-1" />
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Duração (dias)
              </label>
              <q-input v-model.number="editCycleForm.durationDays" type="number" outlined dense bg-color="grey-1"
                min="1" />
            </div>
          </template>
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Encerramento Previsto
            </label>
            <q-input v-model="editCycleForm.expectedEndDate" type="date" outlined dense bg-color="grey-1"
              :min="editingCycleStatus === 'CLOSED' ? tomorrowStr() : undefined" />
          </div>
          <div v-if="clubType === 'MOVIE' && editingCycleStatus !== 'CLOSED'">
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Data da Sessão (Opcional)
            </label>
            <q-input v-model="editCycleForm.sessionDate" type="date" outlined dense bg-color="grey-1" />
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-5 pt-2 border-t border-gray-50">
          <q-btn flat no-caps label="Cancelar" class="text-xs text-gray-500" v-close-popup />
          <q-btn unelevated no-caps color="indigo-7" label="Salvar Datas" class="rounded-xl px-4 text-xs font-bold"
            @click="saveCycleDates" />
        </div>
      </q-card>
    </q-dialog>

    <!-- Modal Marco / Etapa -->
    <q-dialog v-model="showMilestoneModal" persistent backdrop-filter="blur(4px)">
      <q-card class="w-full max-w-sm bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-bold text-gray-900 m-0">
            {{ editingMilestone ? 'Editar' : 'Novo' }} {{ clubType === 'BOOK' ? 'Marco' : 'Etapa' }}
          </h3>
          <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Título *
            </label>
            <q-input v-model="milestoneForm.title" outlined dense bg-color="grey-1" placeholder="Ex: Primeiro marco" />
          </div>
          <div v-if="clubType === 'BOOK'">
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Parte do Livro
            </label>
            <q-input v-model="milestoneForm.targetPart" outlined dense bg-color="grey-1"
              placeholder="Ex: Capítulos 1 a 5" />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Descrição
            </label>
            <q-input v-model="milestoneForm.description" outlined dense type="textarea" rows="2" bg-color="grey-1"
              placeholder="Pontos de discussão..." />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Data Prevista (Opcional)
            </label>
            <q-input v-model="milestoneForm.expectedDate" type="date" outlined dense bg-color="grey-1" />
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-5 pt-2 border-t border-gray-50">
          <q-btn flat no-caps label="Cancelar" class="text-xs text-gray-500" v-close-popup />
          <q-btn unelevated no-caps color="indigo-7" label="Salvar" class="rounded-xl px-4 text-xs font-bold"
            @click="saveMilestone" />
        </div>
      </q-card>
    </q-dialog>

    <!-- Modal Configurar Avaliação do Ciclo (Moderador) -->
    <q-dialog v-model="showEvalSettingsModal" persistent backdrop-filter="blur(4px)">
      <q-card class="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-gray-900 m-0">Configurar Avaliação</h3>
          <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase mb-1.5">Modo de avaliação</label>
          <q-btn-toggle v-model="evalSettingsForm.evaluationMode" spread no-caps unelevated toggle-color="indigo-7"
            color="grey-2" text-color="grey-8" class="rounded-xl text-xs font-bold" :options="[
              { label: 'Nota Geral', value: 'OVERALL' },
              { label: 'Categorias', value: 'CATEGORIES' },
            ]" />
        </div>

        <div v-if="evalSettingsForm.evaluationMode !== 'OVERALL'" class="space-y-2.5">
          <label class="block text-xs font-bold text-gray-700 uppercase">Categorias deste ciclo</label>

          <div class="flex gap-2">
            <q-input v-model="newCategoryName" outlined dense bg-color="grey-1" placeholder="Nova categoria..."
              class="flex-1" @keyup.enter="addCategory" />
            <q-btn unelevated no-caps color="indigo-7" icon="add" label="Adicionar" class="rounded-xl text-xs font-bold"
              @click="addCategory" />
          </div>

          <div class="flex flex-wrap gap-1.5">
            <q-chip v-for="(cat, idx) in evalSettingsForm.evaluationCategories" :key="cat + idx" removable
              color="indigo-1" text-color="indigo-8" class="text-xs font-bold"
              @remove="evalSettingsForm.evaluationCategories.splice(idx, 1)">
              {{ cat }}
            </q-chip>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-gray-50">
          <q-btn flat no-caps label="Cancelar" class="text-xs text-gray-500" v-close-popup />
          <q-btn unelevated no-caps color="indigo-7" label="Salvar" class="rounded-xl px-4 text-xs font-bold"
            @click="saveEvalSettings" />
        </div>
      </q-card>
    </q-dialog>

    <!-- Modal Avaliação do Ciclo -->
    <q-dialog v-model="showEvalModal" persistent backdrop-filter="blur(4px)">
      <q-card
        class="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-bold text-gray-900 m-0">Avaliar Obra do Ciclo</h3>
          <q-btn flat round dense icon="close" class="text-gray-400" v-close-popup />
        </div>

        <div class="space-y-4">
          <div v-if="evalMode !== 'CATEGORIES'" class="bg-gray-50 rounded-xl p-3 flex flex-col items-center">
            <span class="text-[11px] font-bold text-gray-500 uppercase mb-1">Nota Geral</span>
            <StarRating v-model="evalForm.overallRating" :size="28" class="items-center" />
            <span class="text-xs font-bold text-indigo-600 mt-1">{{ formatRating(evalForm.overallRating) }}</span>
          </div>

          <div v-if="evalMode !== 'OVERALL' && evalCategories.length" class="space-y-2.5">
            <span class="block text-xs font-bold text-gray-700 uppercase">Avaliação por Categorias</span>
            <div v-for="cat in evalCategories" :key="cat"
              class="flex items-center justify-between gap-2 bg-gray-50 rounded-xl px-3 py-2">
              <span class="text-xs font-semibold text-gray-700">{{ cat }}</span>
              <div class="flex items-center gap-2">
                <StarRating v-model="evalForm.categoryScores[cat]" :size="18" />
                <span class="text-xs font-bold text-amber-600 w-8 text-right">
                  {{ formatRating(evalForm.categoryScores[cat] || 0) }}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Resenha Individual (Opcional)
            </label>
            <q-input v-model="evalForm.reviewContent" outlined dense type="textarea" rows="3" bg-color="grey-1"
              placeholder="Sua resenha também será exibida na página oficial da obra..." />
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-5 pt-2 border-t border-gray-50">
          <q-btn flat no-caps label="Cancelar" class="text-xs text-gray-500" v-close-popup />
          <q-btn unelevated no-caps color="indigo-7" label="Salvar Avaliação" :loading="savingEval"
            class="rounded-xl px-5 text-xs font-bold" @click="submitEvaluation" />
        </div>
      </q-card>
    </q-dialog>

    <ModalConfirmacao v-model="showCloseConfirm" title="Encerrar este ciclo?"
      message="Ao encerrar, a data real será registrada, as estantes dos integrantes serão atualizadas para concluído e as avaliações serão liberadas."
      icon="check_circle" confirm-label="Sim, Encerrar" confirm-color="indigo-7" @confirm="confirmCloseCycle" />

    <ModalConfirmacao v-model="showDeleteCycleConfirm" title="Excluir este ciclo?"
      message="O ciclo, seus marcos e avaliações serão removidos permanentemente do clube." confirm-label="Sim, Excluir"
      @confirm="confirmDeleteCycle" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import StarRating from './StarRating.vue';
import ModalConfirmacao from './ModalConfirmacao.vue';
import api from '../services/api';
import { useAuthStore } from '../stores/auth.store';

const props = defineProps({
  clubId: { type: String, required: true },
  clubType: { type: String, required: true },
  isModerator: { type: Boolean, default: false },
  cycles: { type: Array, default: () => [] },
});

const emit = defineEmits(['refresh']);
const router = useRouter();
const $q = useQuasar();
const authStore = useAuthStore();

const todayStr = () => new Date().toISOString().slice(0, 10);
const tomorrowStr = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};
const addDaysStr = (base, days) => {
  const d = new Date(base || Date.now());
  d.setDate(d.getDate() + Number(days || 30));
  return d.toISOString().slice(0, 10);
};

// Criar Ciclo
const showCreateCycleModal = ref(false);
const savingCycle = ref(false);
const mediaSearch = ref('');
const mediaResults = ref([]);
const searchingMedia = ref(false);
const selectedMedia = ref(null);
const cycleForm = ref({
  startDate: todayStr(),
  durationDays: 30,
  expectedEndDate: addDaysStr(todayStr(), 30),
  sessionDate: '',
});

watch(
  () => [cycleForm.value.startDate, cycleForm.value.durationDays],
  ([start, days]) => {
    if (start && days) {
      cycleForm.value.expectedEndDate = addDaysStr(start, days);
    }
  },
);

const openCreateCycleModal = () => {
  selectedMedia.value = null;
  mediaSearch.value = '';
  mediaResults.value = [];
  const start = todayStr();
  cycleForm.value = {
    startDate: start,
    durationDays: 30,
    expectedEndDate: addDaysStr(start, 30),
    sessionDate: '',
  };
  showCreateCycleModal.value = true;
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

const createCycle = async () => {
  if (!selectedMedia.value) {
    $q.notify({ type: 'negative', message: 'Selecione uma obra.' });
    return;
  }
  savingCycle.value = true;
  try {
    await api.post(`/clubs/${props.clubId}/cycles`, {
      externalId: selectedMedia.value.externalId,
      startDate: cycleForm.value.startDate,
      durationDays: cycleForm.value.durationDays,
      expectedEndDate: cycleForm.value.expectedEndDate,
      sessionDate: cycleForm.value.sessionDate || null,
    });
    showCreateCycleModal.value = false;
    $q.notify({ type: 'positive', message: 'Ciclo criado com sucesso!' });
    emit('refresh');
  } catch (error) {
    $q.notify({ type: 'negative', message: error.response?.data?.error || 'Erro ao criar ciclo.' });
  } finally {
    savingCycle.value = false;
  }
};

// Editar Datas
const showEditCycleModal = ref(false);
const editingCycleId = ref(null);
const editingCycleStatus = ref('ACTIVE');
const editCycleForm = ref({ startDate: '', durationDays: 30, expectedEndDate: '', sessionDate: '' });

const openEditCycleModal = (cycle) => {
  editingCycleId.value = cycle.id;
  editingCycleStatus.value = cycle.status;
  editCycleForm.value = {
    startDate: cycle.startDate?.slice(0, 10) || '',
    durationDays: cycle.durationDays || 30,
    expectedEndDate: cycle.expectedEndDate?.slice(0, 10) || '',
    sessionDate: cycle.sessionDate ? cycle.sessionDate.slice(0, 10) : '',
  };
  showEditCycleModal.value = true;
};

const saveCycleDates = async () => {
  try {
    const payload =
      editingCycleStatus.value === 'CLOSED'
        ? { expectedEndDate: editCycleForm.value.expectedEndDate }
        : {
          startDate: editCycleForm.value.startDate,
          durationDays: editCycleForm.value.durationDays,
          expectedEndDate: editCycleForm.value.expectedEndDate,
          sessionDate: editCycleForm.value.sessionDate || null,
        };

    await api.patch(`/clubs/${props.clubId}/cycles/${editingCycleId.value}`, payload);
    showEditCycleModal.value = false;
    $q.notify({ type: 'positive', message: 'Datas atualizadas!' });
    emit('refresh');
  } catch (error) {
    $q.notify({ type: 'negative', message: error.response?.data?.error || 'Erro ao atualizar datas.' });
  }
};

// Encerrar / Excluir Ciclo
const showCloseConfirm = ref(false);
const closingCycleId = ref(null);
const askCloseCycle = (cycle) => {
  closingCycleId.value = cycle.id;
  showCloseConfirm.value = true;
};

const confirmCloseCycle = async () => {
  try {
    await api.post(`/clubs/${props.clubId}/cycles/${closingCycleId.value}/close`);
    showCloseConfirm.value = false;
    $q.notify({ type: 'positive', message: 'Ciclo encerrado e avaliações liberadas!' });
    emit('refresh');
  } catch (error) {
    $q.notify({ type: 'negative', message: error.response?.data?.error || 'Erro ao encerrar ciclo.' });
  }
};

const showDeleteCycleConfirm = ref(false);
const deletingCycleId = ref(null);
const askDeleteCycle = (cycle) => {
  deletingCycleId.value = cycle.id;
  showDeleteCycleConfirm.value = true;
};

const confirmDeleteCycle = async () => {
  try {
    await api.delete(`/clubs/${props.clubId}/cycles/${deletingCycleId.value}`);
    showDeleteCycleConfirm.value = false;
    $q.notify({ type: 'positive', message: 'Ciclo excluído.' });
    emit('refresh');
  } catch (error) {
    $q.notify({ type: 'negative', message: error.response?.data?.error || 'Erro ao excluir ciclo.' });
  }
};

// Marcos / Etapas
const showMilestoneModal = ref(false);
const milestoneCycleId = ref(null);
const editingMilestone = ref(null);
const milestoneForm = ref({ title: '', targetPart: '', description: '', expectedDate: '' });

const openMilestoneModal = (cycle, milestone = null) => {
  milestoneCycleId.value = cycle.id;
  editingMilestone.value = milestone;
  milestoneForm.value = milestone
    ? {
      title: milestone.title,
      targetPart: milestone.targetPart || '',
      description: milestone.description || '',
      expectedDate: milestone.expectedDate ? milestone.expectedDate.slice(0, 10) : '',
    }
    : { title: '', targetPart: '', description: '', expectedDate: '' };
  showMilestoneModal.value = true;
};

const saveMilestone = async () => {
  if (!milestoneForm.value.title.trim()) return;
  try {
    if (editingMilestone.value) {
      await api.patch(
        `/clubs/${props.clubId}/cycles/${milestoneCycleId.value}/milestones/${editingMilestone.value.id}`,
        milestoneForm.value,
      );
    } else {
      await api.post(
        `/clubs/${props.clubId}/cycles/${milestoneCycleId.value}/milestones`,
        milestoneForm.value,
      );
    }
    showMilestoneModal.value = false;
    emit('refresh');
  } catch (error) {
    $q.notify({ type: 'negative', message: error.response?.data?.error || 'Erro ao salvar.' });
  }
};

const deleteMilestone = async (cycleId, milestoneId) => {
  await api.delete(`/clubs/${props.clubId}/cycles/${cycleId}/milestones/${milestoneId}`);
  emit('refresh');
};

// Configurar Avaliação (Moderador)
const showEvalSettingsModal = ref(false);
const settingsCycleId = ref(null);
const newCategoryName = ref('');
const evalSettingsForm = ref({ evaluationMode: 'OVERALL', evaluationCategories: [] });

const openEvalSettingsModal = (cycle) => {
  settingsCycleId.value = cycle.id;
  newCategoryName.value = '';
  evalSettingsForm.value = {
    evaluationMode: cycle.evaluationMode || 'OVERALL',
    evaluationCategories: [...(cycle.evaluationCategories || [])],
  };
  showEvalSettingsModal.value = true;
};

const addCategory = () => {
  const cat = newCategoryName.value.trim();
  if (!cat) return;
  if (!evalSettingsForm.value.evaluationCategories.includes(cat)) {
    evalSettingsForm.value.evaluationCategories.push(cat);
  }
  newCategoryName.value = '';
};

const saveEvalSettings = async () => {
  try {
    await api.patch(`/clubs/${props.clubId}/cycles/${settingsCycleId.value}`, evalSettingsForm.value);
    showEvalSettingsModal.value = false;
    $q.notify({ type: 'positive', message: 'Configuração de avaliação salva!' });
    emit('refresh');
  } catch (error) {
    $q.notify({ type: 'negative', message: error.response?.data?.error || 'Erro ao salvar configuração.' });
  }
};

// Avaliações
const showEvalModal = ref(false);
const savingEval = ref(false);
const evalCycleId = ref(null);
const evalMode = ref('OVERALL');
const evalCategories = ref([]);
const evalForm = ref({ overallRating: 0, categoryScores: {}, reviewContent: '' });

const getMyEvaluation = (cycle) =>
  cycle.evaluations?.find((e) => e.userId === authStore.user?.id);

const openEvaluationModal = (cycle) => {
  evalCycleId.value = cycle.id;
  evalMode.value = cycle.evaluationMode || 'OVERALL';
  evalCategories.value = cycle.evaluationCategories || [];
  const mine = getMyEvaluation(cycle);
  const prevReview = cycle.myIndividualReview;

  const scores = {};
  for (const cat of evalCategories.value) {
    scores[cat] = mine?.categoryScores?.[cat] ?? 0;
  }

  const initialOverall = mine
    ? mine.overallRating
    : evalMode.value === 'OVERALL' && prevReview
      ? prevReview.rating
      : 0;

  const initialContent = mine
    ? mine.reviewContent || ''
    : prevReview?.content || '';

  evalForm.value = {
    overallRating: initialOverall,
    categoryScores: scores,
    reviewContent: initialContent,
  };
  showEvalModal.value = true;
};

const submitEvaluation = async () => {
  savingEval.value = true;
  try {
    await api.post(`/clubs/${props.clubId}/cycles/${evalCycleId.value}/evaluations`, evalForm.value);
    showEvalModal.value = false;
    $q.notify({ type: 'positive', message: 'Avaliação salva!' });
    emit('refresh');
  } catch (error) {
    $q.notify({ type: 'negative', message: error.response?.data?.error || 'Erro ao avaliar.' });
  } finally {
    savingEval.value = false;
  }
};

const formatDate = (date) => {
  if (!date) return '';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(date));
};

const formatRating = (val) => {
  const n = Number(val || 0);
  return Number.isInteger(n) ? `${n}.0` : String(Number(n.toFixed(2)));
};

const getMediaCover = (media) => {
  if (!media?.posterPath) return 'https://placehold.co/120x180/e5e7eb/6b7280?text=Sem+Capa';
  if (media.type === 'MOVIE' && media.posterPath.startsWith('/')) {
    return `https://image.tmdb.org/t/p/w500${media.posterPath}`;
  }
  return media.posterPath.replace('http://', 'https://');
};

const goToMedia = (media) => {
  if (!media) return;
  const isBook = media.type === 'BOOK';
  const externalId = isBook ? media.bookDetails?.googleBooksId : media.movieDetails?.tmdbId;
  if (!externalId) return;
  router.push({ name: 'details-item', params: { type: isBook ? 'book' : 'movie', externalId } });
};
</script>
