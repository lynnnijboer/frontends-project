<template>
    <div class="chart-container">
        <canvas ref="chartCanvas"></canvas>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { Chart, registerables } from 'chart.js';
import { date } from 'quasar';

Chart.register(...registerables);

const props = defineProps<{
    metric: Metric,
    logEntries: LogEntry[]
}>();

const chartCanvas = ref(null);
let chartInstance = null;

const chartData = computed(() => {
    const sortedEntries = [...props.logEntries].sort((a, b) =>
        new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime()
    );

    const startDate = sortedEntries.length > 0
        ? new Date(sortedEntries[0].loggedAt)
        : new Date();

    const startLabel = date.formatDate(startDate, 'MMM D');
    const goal = parseFloat(props.metric.goal);
    const startValue = parseFloat(props.metric.start);

    const labels = [startLabel, ...sortedEntries.map(entry =>
        date.formatDate(entry.loggedAt, 'MMM D')
    )];

    const dataValues = [startValue, ...sortedEntries.map(entry => entry.value)];
    const goalValues = labels.map(() => goal);

    return {
        labels,
        datasets: [
            {
                label: props.metric.name,
                data: dataValues,
                backgroundColor: '#42A5F5',
                borderColor: '#1976D2',
                borderWidth: 2,
                tension: 0.3,
                fill: false
            },
            {
                label: 'Goal',
                data: goalValues,
                backgroundColor: 'rgba(244, 67, 54, 0.2)',
                borderColor: 'rgba(244, 67, 54, 0.8)',
                borderWidth: 1,
                borderDash: [5, 5],
                pointRadius: 0
            }
        ]
    };
});

const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: 'top',
        },
        tooltip: {
            callbacks: {
                label: function (context) {
                    let label = context.dataset.label || '';
                    if (label) {
                        label += ': ';
                    }
                    label += context.parsed.y;
                    if (context.datasetIndex === 0) {
                        const goal = parseFloat(props.metric.goal);
                        const percentage = Math.round((context.parsed.y / goal) * 100);
                        label += ` (${percentage}% of goal)`;
                    }
                    return label;
                }
            }
        }
    },
    scales: {
        y: {
            beginAtZero: true,
            suggestedMax: parseFloat(props.metric.goal) * 1.2,
            ticks: {
                callback: function (value) {
                    return value + ' ' + props.metric.type.value;
                }
            }
        }
    }
};

watch(() => props.logEntries, () => {
    updateChart();
}, { deep: true });

onMounted(() => {
    if (chartCanvas.value) {
        chartInstance = new Chart(chartCanvas.value, {
            type: 'line',
            data: chartData.value,
            options: chartOptions
        });
    }
});

function updateChart() {
    if (chartInstance) {
        chartInstance.data = chartData.value;
        chartInstance.options.scales.y.suggestedMax = parseFloat(props.metric.goal) * 1.2;
        chartInstance.update();
    }
}
</script>

<style scoped>
.chart-container {
    position: relative;
    height: 100%;
    width: 100%;
}
</style>