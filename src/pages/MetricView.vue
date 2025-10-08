<template>
  <q-page class="q-pa-md">
    <q-page-sticky position="top-left" :offset="[18, 18]">
      <q-btn round color="primary" icon="arrow_back" @click="goBack" />
    </q-page-sticky>

    <div v-if="metric">
      <div class="row items-center justify-between q-mb-md">
        <h1 class="title-1 q-mb-none">{{ metric.name }}</h1>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <q-card flat bordered class="q-pa-md">
            <div class="text-h6 text-center">Starting {{ metric.type.value }}</div>
            <div class="text-center q-mt-sm">
              <span class="text-h4">{{ metric.start }}</span>
              <span class="text-h6 text-grey q-ml-sm">{{ metric.type.value }}</span>
            </div>
          </q-card>
        </div>

        <div class="col-12 col-md-6">
          <q-card flat bordered class="q-pa-md">
            <div class="text-h6 text-center">Current {{ metric.type.value }}</div>
            <div class="text-center q-mt-sm">
              <span class="text-h4">{{ metric.value }}</span>
              <span class="text-h6 text-grey q-ml-sm">{{ metric.type.value }}</span>
            </div>
          </q-card>
        </div>

        <div class="col-12">
          <q-card flat bordered class="q-pa-md">
            <div class="text-h6 text-center">Goal</div>
            <div class="text-center q-mt-sm">
              <span class="text-h4">{{ metric.goal }}</span>
              <span class="text-h6 text-grey q-ml-sm">{{ metric.type.value }}</span>
            </div>
          </q-card>
        </div>

        <div class="col-12">
          <q-card flat bordered class="q-pa-md">
            <div class="text-h6 text-center q-mb-md">Progress</div>
            <div class="row justify-center">
              <q-knob v-model="progressPercentage" size="150px" :thickness="0.2" color="primary" track-color="grey-3"
                show-value class="text-primary">
                {{ progressPercentage }}%
              </q-knob>
            </div>
            <div class="text-center q-mt-md">
              <q-badge color="primary">
                {{ metric.value }} of {{ metric.goal }} {{ metric.type.value }}
              </q-badge>
            </div>
          </q-card>
        </div>

        <div class="col-12">
          <q-card flat bordered class="q-pa-md">
            <div class="text-h6 text-center q-mb-md">History</div>
            <div style="height: 300px;">
              <div v-if="filteredLogEntries.length > 0">
                <Chart :metric="metric" :log-entries="filteredLogEntries" />
              </div>
              <div v-else class="text-center text-grey q-mt-xl">
                <q-icon name="show_chart" size="xl" />
                <div>No data available for this metric</div>
                <q-btn color="primary" label="Add First Entry" @click="addFirstEntry" class="q-mt-md" />
              </div>
            </div>
          </q-card>
        </div>
        <div>
          <q-btn icon="edit" color="primary" type="submit" label="Edit metric" @click.stop="editMetric(metric.id)" />
        </div>
      </div>
    </div>

    <div v-else class="text-center q-mt-xl">
      <q-spinner color="primary" size="3em" />
      <div class="q-mt-md">Loading metric data...</div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Metric, LogEntry } from '../models/models'
import Chart from '../components/Chart.vue'

const route = useRoute()
const router = useRouter()
const metric = ref<Metric | null>(null)
const logEntries = ref<LogEntry[]>([])

const progressPercentage = computed<number>(() => {
  if (!metric.value) return 0

  const start = parseFloat(metric.value.start)
  const goal = parseFloat(metric.value.goal)
  const current = parseFloat(metric.value.value)

  if (isNaN(start) || isNaN(goal)) return 0
  if (start === goal) return 100

  if (start < goal) {
    const progress = ((current - start) / (goal - start)) * 100
    return Math.round(Math.max(0, Math.min(progress, 100)))
  }

  const progress = ((start - current) / (start - goal)) * 100
  return Math.round(Math.max(0, Math.min(progress, 100)))
})

const filteredLogEntries = computed<LogEntry[]>(() => {
  if (!metric.value) return []
  return logEntries.value
    .filter((entry: LogEntry) => entry.metricId === metric.value?.id)
    .sort((a: LogEntry, b: LogEntry) => new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime())
})

const loadLogEntries = (): void => {
  logEntries.value = LogEntry.all()
}

const goBack = (): void => {
  router.go(-1)
}

const addFirstEntry = (): void => {
  router.push(`/activity-log?metricId=${metric.value?.id}`)
}

const editMetric = (id: number): void => {
  router.push(`/metric/${id}/edit`);
};

onMounted((): void => {
  const id = Number(route.params.id)
  metric.value = Metric.get(id)
  loadLogEntries()
})
</script>
