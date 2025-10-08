<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />
        <q-toolbar-title>
          Health Metrics Tracker
        </q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      class="bg-grey-1"
    >
      <q-list>
        <q-item-label header class="text-grey-8">
          Menu
        </q-item-label>

        <q-item clickable v-ripple to="/" exact>
          <q-item-section avatar>
            <q-icon name="insights" />
          </q-item-section>
          <q-item-section>
            Health Metrics
          </q-item-section>
        </q-item>

        <q-item clickable v-ripple to="/activity-log">
          <q-item-section avatar>
            <q-icon name="list_alt" />
          </q-item-section>
          <q-item-section>
            Activity Log
          </q-item-section>
          <q-item-section side>
            <q-badge color="primary" rounded />
          </q-item-section>
        </q-item>

        <q-separator class="q-my-md" />

        <q-item-label header class="text-grey-8">
          Create a Metric
        </q-item-label>

        <q-item clickable v-ripple to="/metric/new">
          <q-item-section avatar>
            <q-icon name="add_circle" color="primary" />
          </q-item-section>
          <q-item-section>
            Add New Metric
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const leftDrawerOpen = ref(false);
</script>

<style scoped>
.metric-card {
  border-radius: 12px;
  width: 100%;
  border: 1px solid #dbdbdb;
}

@media (min-width: 600px) {
  .metric-card {
    width: calc(50% - 8px);
  }
}

@media (min-width: 1024px) {
  .metric-card {
    width: calc(33.333% - 10px);
  }
}
</style>