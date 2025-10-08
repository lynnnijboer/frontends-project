import { createApp } from 'vue';
import { Quasar } from 'quasar';
import App from './App.vue';
import quasarConfig from '../quasar.config';

const app = createApp(App);

app.use(Quasar, quasarConfig);

app.mount('#app');

// Add this to your main.js
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('ServiceWorker registration successful');
      })
      .catch((err) => {
        console.log('ServiceWorker registration failed: ', err);
      });
  });
}
