// import { defineConfig, type PluginOption } from 'vite'
// import react from '@vitejs/plugin-react'
// import { visualizer } from "rollup-plugin-visualizer";

// // https://vite.dev/config/
// // export default defineConfig(({command}) => {


// export default defineConfig(({ command }) => {
  
//   if (command === 'serve') {
//     return {
//       // dev specific config
//       plugins: [
//         react(),
//         visualizer() as PluginOption
//       ],
      
//     }
//   } else {
//     // command === 'build'
//     return {
//       // build specific config
//       plugins: [
//         react(),
//         visualizer() as PluginOption
//       ],
//       server: {
//         allowedHosts: ["localhost", "bwhc-etl.uniklinik-freiburg.de"],
//             // allowedHosts: true,
//       hmr: {
//         protocol: 'wss',
//               host: 'bwhc-etl.uniklinik-freiburg.de',
//               //port: '443' 
//           }
//       }

//     }
//   }
// })



import { defineConfig, type PluginOption } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  if (command === 'serve') {
    // Dev server config
    return {
      plugins: [react(), visualizer() as PluginOption],
      server: {
        host: true,            // listen on 0.0.0.0 inside Docker
        port: 5173,
        allowedHosts: ['localhost', 'bwhc-etl.uniklinik-freiburg.de'],
        hmr: {
          protocol: 'ws',
          host: 'localhost'
        }
      }
    }
  }

  // command === 'build' (used for `vite build`) and later `vite preview` reads the preview block
  return {
    plugins: [react(), visualizer() as PluginOption],
    preview: {
      host: '0.0.0.0',       // make preview reachable from host
      port: 5173
    }
  }
})
