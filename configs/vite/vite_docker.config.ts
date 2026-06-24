

import { defineConfig, mergeConfig } from 'vite'
import vite_baseConfig from './vite_base.config'


// docker specific config
export default defineConfig(
  
  mergeConfig(
    vite_baseConfig, 
    {
      server: {
        host: '0.0.0.0',
        watch: {
            usePolling: true
        }
      }
    }
  )
)
