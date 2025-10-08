<template>
    <q-page class="q-pa-md">
        <h1 class="title-1 q-mb-md">My Health Metrics</h1>

        <div class="row q-col-gutter-md">
            <div v-for="metric in metrics" :key="metric.id" class="col-12 col-sm-6 col-md-4">
                <MetricCard :metric="metric" />
            </div>

            <div class="col-12 col-sm-6 col-md-4">
                <q-card flat bordered class="full-height flex flex-center cursor-pointer" @click="goToNewMetric()">
                    <div class="text-center q-pa-lg">
                        <q-icon name="add_circle" size="xl" color="primary" />
                        <div class="text-h6 q-mt-sm">Add New Metric</div>
                    </div>
                </q-card>
            </div>
        </div>
    </q-page>
</template>

<script setup lang="ts">
import { Metric } from '../models/models';
import MetricCard from '../components/MetricCard.vue';
import { useRouter } from 'vue-router';
import { computed } from 'vue';

const router = useRouter();
const metrics = computed<Metric[]>(() => Metric.all());

const goToNewMetric = () => {
    router.push('/metric/new')
}
</script>