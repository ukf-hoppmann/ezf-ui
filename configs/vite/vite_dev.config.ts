import { defineConfig, mergeConfig } from 'vite';
import vite_baseConfig from './vite_base.config';

// dev specific config
export default defineConfig(
  
  mergeConfig(vite_baseConfig, {

  })
)