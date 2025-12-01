

import { defineConfig, type PluginOption } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'


// docker specific config
export default defineConfig({
  plugins: [react(), visualizer() as PluginOption],
    // preview: {
    //   port: 5173
    // },
  server: {
    host: '0.0.0.0',
    watch: {
        usePolling: true
    }
  },
})
