<template>
  <q-page>
    <q-page-sticky position="top-left" :offset="[18, 18]">
      <q-btn class="arrow-back" round color="primary" icon="arrow_back" @click="goBack" />
    </q-page-sticky>

    <div class="q-mt-lg">
      <h2 class="title-1 q-pt-xl q-pb-sm">
        {{ isNewMetric ? 'Create New Metric' : 'Edit Metric' }}
      </h2>

      <q-card flat class="metric-card q-pa-lg">
        <q-form @submit.prevent="saveMetric">
          <div class="column q-col-gutter-md">
            <div class="col-md-6">
              <q-select v-model="selectedCategory" :options="categories" label="Select Metric Category" outlined
                clearable />
            </div>
            <div class="col-md-6">
              <q-select v-model="selectedUnit" :options="filteredUnits" label="Select Unit" outlined
                :disable="!selectedCategory" clearable />
            </div>
            <div class="col-md-6">
              <q-input v-model="form.start" :label="`Starting ${form.type.label || 'value'}`" outlined
                :disable="!selectedUnit" clearable :rules="[(val: String) => !!val || 'Start value is required']" />
            </div>
            <div class="col-md-6">
              <q-input v-model="form.goal" :label="`Metric goal in ${form.type.label || 'unit above'}`" outlined
                :disable="!form.start" clearable :rules="[(val: string) => !!val || 'Goal is required']" />
            </div>
            <div class="col-md-6">
              <q-select v-model="form.icon" :options="iconOptions" label="Icon" outlined
                :rules="[(val: String) => !!val || 'Icon is required']">
                <template v-slot:option="scope">
                  <q-item v-bind="scope.itemProps">
                    <q-item-section avatar>
                      <q-icon :name="scope.opt" />
                    </q-item-section>
                  </q-item>
                </template>
              </q-select>
            </div>
          </div>

          <div class="row q-mt-md justify-between items-center">
            <q-btn label="Cancel" color="grey" flat @click="goBack" class="q-mr-sm" />
            <q-btn label="Save" type="submit" color="primary" :loading="saving" />
          </div>
        </q-form>
      </q-card>
    </div>

    <q-dialog v-model="showDeleteConfirm">
      <q-card>
        <q-card-section>
          <div class="text-h6">Confirm Delete</div>
        </q-card-section>

        <q-card-section>
          Are you sure you want to delete this metric? This action cannot be undone.
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="primary" v-close-popup />
          <q-btn flat label="Delete" color="negative" v-close-popup @click="deleteMetric" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Metric } from '../models/models'
import { MetricActions } from '../models/MetricActions';

interface MetricForm {
  name: string
  type: string
  start: string
  value: string
  icon: string
  goal: string
}

interface UnitsByCategory {
  [key: string]: string[]
}

const {
  showDeleteConfirm,
  deleteMetric
} = MetricActions();

const route = useRoute()
const router = useRouter()

const props = defineProps<{ id: string }>()
const isNewMetric = computed(() => props.id === 'new')

const saving = ref(false)

const form = ref<MetricForm>({
  name: '',
  type: 'kg',
  start: '0',
  icon: 'fitness_center',
  goal: '',
})

const unitsByCategory: UnitsByCategory = {
  'Weight Loss': ['kg', 'g', 'lb'],
  'Running': ['km', 'miles', 'minutes'],
  'Cycling': ['km', 'miles', 'minutes'],
  'Swimming': ['meters', 'km', 'minutes'],
  'Strength Training': ['kg', 'lb', 'reps'],
  'Sleep': ['hours', 'minutes'],
  'Hydration': ['liter', 'ml'],
  'Blood Pressure': ['mmHg'],
  'Heart Rate': ['bpm'],
  'Nutrition': ['calories', 'g', 'servings'],
  'Steps': ['steps'],
  'Meditation': ['minutes', 'hours'],
  'Calories Burned': ['calories'],
  'Body Measurements': ['cm', 'inches', 'kg', 'lb'],
  'Flexibility': ['degrees'],
  'Mental Health': ['scale'],
  'Distance': ['km', 'miles'],
  'Pace': ['min/km', 'min/mile'],
  'Speed': ['km/h', 'mph'],
  'Endurance': ['minutes', 'hours'],
  'Recovery Time': ['hours', 'days'],
}

const iconOptions = [
  'fitness_center',
  'monitor_heart',
  'favorite',
  'local_drink',
  'hotel',
  'directions_run',
  'whatshot',
  'spa',
  'scale',
  'healing',
  'thermostat',
  'bloodtype',
  'water_drop',
  'air',
  'self_improvement',
]

const categories = Object.keys(unitsByCategory)
const selectedCategory = ref<string | null>(null)
const selectedUnit = ref<string | null>(null)

const filteredUnits = computed(() => {
  if (!selectedCategory.value) return []
  return unitsByCategory[selectedCategory.value].map(unit => ({
    label: unit,
    value: unit,
  }))
})

watch(selectedCategory, (newCategory: String) => {
  if (newCategory) {
    form.value.name = newCategory
    form.value.type = ''
  }
})

watch(selectedUnit, (newUnit: String) => {
  form.value.type = newUnit || ''
})

watch(() => form.value.type, (newType: String) => {
  selectedUnit.value = newType || null
})

onMounted(() => {
  if (!isNewMetric.value) {
    loadExistingMetric()
  }
})

function loadExistingMetric() {
  const metricId = Number(route.params.id)
  try {
    const metric = Metric.get(metricId)
    form.value = {
      name: metric.name,
      type: metric.type,
      start: metric.start,
      icon: metric.icon,
      goal: metric.goal,
    }

    selectedCategory.value = metric.name

    selectedUnit.value = metric.type
  } catch (error) {
    console.error('Failed to load metric:', error)
  }
}

function goBack() {
  router.go(-1)
}

async function saveMetric() {
  saving.value = true
  try {
    if (isNewMetric.value) {
      const newMetric = Metric.create(form.value)
      console.log('Created metric:', newMetric)
    } else {
      const metricId = Number(route.params.id)
      const metric = Metric.get(metricId)
      Object.assign(metric, form.value)
      console.log('Updated metric:', metric)
    }
    goBack()
  } catch (error) {
    console.error('Failed to save metric:', error)
  } finally {
    saving.value = false
  }
}

function confirmDelete() {
  showDeleteConfirm.value = true
}
</script>

<style scoped>
.metric-card {
  max-width: 800px;
  margin: 0 auto;
}

.title-1 {
  text-align: center;
  font-weight: 500;
}
</style>
