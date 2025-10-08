<template>
  <q-slide-item @click="viewMetricDetails(metric.id)" @left="editMetric(metric.id)"
    @right="confirmDeleteMetric(metric.id)" left-color="blue" right-color="red">
    <template v-slot:left>
      <q-icon name="edit" />
    </template>
    <template v-slot:right>
      <q-icon name="delete" />
    </template>

    <q-card flat bordered>
      <q-card-section class="row items-center">
        <q-icon :name="metric.icon" size="md" color="primary" class="q-mr-md" />
        <div class="title-6">{{ metric.name }}</div>
        <q-space />
        <div class="title-5 text-primary">
          {{ metric.value }} <span class="text-caption text-grey">{{ metric.type.value }}</span>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div class="title-6 q-mb-sm">
          <span class="text-bold">Starting point: </span>{{ metric.start }} {{ metric.type.value }}
        </div>
        <q-separator />
        <div class="title-6 q-mt-sm">
          <span class="text-bold text-positive">Goal: </span>{{ metric.goal }} {{ metric.type.value }}
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat round icon="edit" color="grey" @click.stop="editMetric(metric.id)" />
        <q-btn flat round icon="delete" color="grey" @click.stop="confirmDeleteMetric(metric.id)" />
      </q-card-actions>
    </q-card>
  </q-slide-item>

  <q-dialog v-model="showDeleteConfirm" persistent>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar icon="delete" color="red" text-color="white" />
        <span class="q-ml-sm">Are you sure you want to delete this metric?</span>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" color="primary" v-close-popup />
        <q-btn flat label="Delete" color="red" v-close-popup @click="deleteMetric" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { MetricActions } from '../models/MetricActions';

interface MetricType {
  value: string;
}

interface Metric {
  id: number;
  name: string;
  value: number;
  type: MetricType;
  icon: string;
  goal: number;
  start: number;
}

defineProps<{
  metric: Metric;
}>();

const {
  showDeleteConfirm,
  editMetric,
  viewMetricDetails,
  confirmDeleteMetric,
  deleteMetric
} = MetricActions();
</script>
