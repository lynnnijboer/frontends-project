import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Metric } from '../models/models';

export function MetricActions() {
    const router = useRouter();
    const showDeleteConfirm = ref<boolean>(false);
    const metricToDelete = ref<number | null>(null);

    const editMetric = (id: number): void => {
        router.push(`/metric/${id}/edit`);
    };

    const viewMetricDetails = (id: number): void => {
        router.push(`/metric/${id}`);
    };
    
    const confirmDeleteMetric = (id: number): void => {
        metricToDelete.value = id;
        showDeleteConfirm.value = true;
    };

    const deleteMetric = (): void => {
        if (metricToDelete.value !== null) {
            try {
                const metric = Metric.get(metricToDelete.value);
                if (metric) {
                    metric.delete();
                }
            } catch (e: unknown) {
                console.error('Failed to delete metric:', e);
            } finally {
                showDeleteConfirm.value = false;
                metricToDelete.value = null;
            }
        }
    };

    return {
        showDeleteConfirm,
        metricToDelete,
        editMetric,
        viewMetricDetails,
        confirmDeleteMetric,
        deleteMetric
    };
}