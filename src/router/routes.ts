import type { RouteRecordRaw } from 'vue-router';
import MainLayout from 'src/layouts/MainLayout.vue';
import HomePage from 'src/pages/HomePage.vue';
import MetricView from 'src/pages/MetricView.vue';
import MetricForm from 'src/pages/MetricForm.vue';
import ActivityLog from 'src/pages/ActivityLog.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'home',
        component: HomePage
      },
      {
        path: 'activity-log',
        name: 'activity-log',
        component: ActivityLog
      },
      {
        path: 'metric/new',
        name: 'metric-new',
        component: MetricForm,
        props: { id: 'new' }
      },
      {
        path: 'metric/:id',
        name: 'metric-view',
        component: MetricView
      },
      {
        path: 'metric/:id/edit',
        name: 'metric-edit',
        component: MetricForm,
        props: true
      },
      {
        path: 'metric/:id/history',
        name: 'metric-history',
        component: MetricView
      },  
    ],
  },
];
// path: '/metric/:id/history',
export default routes;