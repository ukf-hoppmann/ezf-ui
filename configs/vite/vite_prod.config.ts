import { defineConfig, type PluginOption } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from "rollup-plugin-visualizer";


export default defineConfig({
      
      envDir: '../config/env',

      // build specific config
      plugins: [
        react(),
        visualizer() as PluginOption
      ],
      server: {
        allowedHosts: ["localhost", "bwhc-etl.uniklinik-freiburg.de"],
            // allowedHosts: true,
      hmr: {
        protocol: 'wss',
              host: 'bwhc-etl.uniklinik-freiburg.de',
          }
      }
})
