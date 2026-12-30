import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
 plugins:[react()],
 appType:'mpa',
 build:{
  rolldownOptions:{
   input:{main:'index.html',confidentialite:'confidentialite/index.html',mentionsLegales:'mentions-legales/index.html'}
  }
 }
});
