<template>
    <q-page class="q-pa-md">
        <h1 class="title-1 q-mb-md">Activity Log</h1>

        <q-btn v-if="availableMetrics.length > 0" color="primary" icon="add" label="Add Today's Log Entry"
            @click="showLogForm()" />
        <p v-else>Come back tomorrow to log again!</p>

        <q-card flat bordered class="q-mt-md">
            <q-card-section>
                <div class="text-h6">Recent Activities</div>
            </q-card-section>

            <q-list bordered separator>
                <q-item v-for="log in logEntries" :key="log.id">
                    <q-item-section avatar>
                        <q-icon :name="getMetric(log.metricId)?.icon || 'help_outline'" color="primary" />
                    </q-item-section>
                    <q-item-section>
                        <q-item-label>{{ getMetric(log.metricId)?.name || 'Unknown Metric' }}</q-item-label>
                        <q-item-label caption>{{ formatDate(log.loggedAt) }}</q-item-label>
                        <q-item-label caption v-if="log.notes">{{ log.notes }}</q-item-label>
                    </q-item-section>
                    <q-item-section side>
                        <q-item-label class="text-weight-bold">
                            {{ log.value }} {{ getMetric(log.metricId)?.type.value || '' }}
                        </q-item-label>
                        <q-btn flat round icon="delete" color="grey" @click="confirmDeleteLog(log.id)" />
                    </q-item-section>
                </q-item>
            </q-list>

            <div v-if="!logEntries.length" class="text-center q-pa-md text-grey">
                No log entries found. Add your first entry!
            </div>
        </q-card>

        <q-dialog v-model="showLogFormDialog">
            <q-card style="min-width: 400px">
                <q-card-section>
                    <div class="text-h6">Add Log Entry</div>
                </q-card-section>

                <q-card-section>
                    <q-form @submit="saveLogEntry">
                        <q-select v-model="currentLog.metricId" :options="availableMetrics" option-value="id"
                            option-label="name" label="Metric" outlined :rules="[val => !!val || 'Required']" emit-value
                            map-options />
                        <q-input v-model.number="currentLog.value" type="number" label="Value" outlined class="q-mt-md"
                            :rules="[val => !!val || 'Required']" />
                        <q-input v-model="currentLog.notes" label="Notes (optional)" outlined type="textarea"
                            class="q-mt-md" />
                    </q-form>
                </q-card-section>

                <q-card-actions align="right">
                    <q-btn flat label="Cancel" color="primary" v-close-popup />
                    <q-btn flat label="Save" color="primary" @click="saveLogEntry" />
                </q-card-actions>
            </q-card>
        </q-dialog>
    </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { date } from 'quasar';
import { LogEntry, Metric } from '../models/models';

interface LogFormEntry {
    metricId: number;
    value: number;
    loggedAt: string;
    notes: string;
}

interface AvailableMetric {
    id: number;
    name: string;
    type: {
        value: string;
    };
    icon: string;
}

const logEntries = ref<LogEntry[]>([]);
const showLogFormDialog = ref(false);

const currentLog = ref<LogFormEntry>({
    metricId: 0,
    value: 0,
    loggedAt: date.formatDate(new Date(), 'YYYY-MM-DD'),
    notes: ''
});

const availableMetrics = computed<AvailableMetric[]>(() => {
    const today = date.formatDate(new Date(), 'YYYY-MM-DD');

    const loggedTodayIds = logEntries.value
        .filter(log => date.formatDate(log.loggedAt, 'YYYY-MM-DD') === today)
        .map(log => log.metricId);

    return Metric.all()
        .filter(metric => !loggedTodayIds.includes(metric.id))
        .map(metric => ({
            id: metric.id,
            name: metric.name,
            type: metric.type,
            icon: metric.icon
        }));
});

const selectedMetricId = ref<number | null>(null);

onMounted(loadLogEntries);

function loadLogEntries(): void {
    logEntries.value = LogEntry.all().sort((a: LogEntry, b: LogEntry) =>
        new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()
    );
}

function getMetric(metricId: number): Metric | undefined {
    return Metric.get(metricId);
}

function formatDate(dateString: Date | string): string {
    return date.formatDate(dateString, 'MMM D, YYYY h:mm A');
}
function showLogForm(): void {
    const firstAvailableMetricId = availableMetrics.value[0]?.id ?? 0;

    currentLog.value = {
        metricId: firstAvailableMetricId,
        value: 0,
        loggedAt: date.formatDate(new Date(), 'YYYY-MM-DD'),
        notes: ''
    };

    selectedMetricId.value = firstAvailableMetricId;
    showLogFormDialog.value = true;
}

function saveLogEntry(): void {
    if (!currentLog.value.metricId || currentLog.value.value === 0) return;

    LogEntry.create({
        metricId: currentLog.value.metricId,
        value: currentLog.value.value,
        loggedAt: currentLog.value.loggedAt,
        notes: currentLog.value.notes || ''
    });

    const metric = Metric.get(currentLog.value.metricId);
    if (metric) {
        metric.value = currentLog.value.value?.toString() || "0";
    }

    showLogFormDialog.value = false;
    loadLogEntries();
}

function confirmDeleteLog(id: number): void {
    const log = LogEntry.get(id);
    if (log && confirm('Are you sure you want to delete this log entry?')) {
        log.delete();
        loadLogEntries();
    }
}
</script>