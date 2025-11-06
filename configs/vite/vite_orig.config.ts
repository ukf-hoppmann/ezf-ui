import { defineConfig, type PluginOption } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from "rollup-plugin-visualizer";

// https://vite.dev/config/
// export default defineConfig(({command}) => {


export default defineConfig(({ command }) => {
  
  if (command === 'serve') {
    return {
      // dev specific config
      plugins: [
        react(),
        visualizer() as PluginOption
      ],
      
    }
  } else {
    // command === 'build'
    return {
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
              //port: '443' 
          }
      }

    }
  }
})



// // original 
//   export default defineConfig({
//   plugins: [
//     react(),
//     visualizer() as PluginOption
//   ],
//   server: {
//   	allowedHosts: ["localhost", "bwhc-etl.uniklinik-freiburg.de"],
//         //allowedHosts: true,
// 	hmr: {
// 		protocol: 'wss',
//       		host: 'bwhc-etl.uniklinik-freiburg.de',
//       		//port: '443' 
//     	}
//   }
// }
// )
