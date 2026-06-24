import { defineConfig, mergeConfig } from 'vite';
import vite_baseConfig from './vite_base.config';


export default defineConfig(

	mergeConfig(
		vite_baseConfig,
		{
			server: {
				allowedHosts: ["localhost", "bwhc-etl.uniklinik-freiburg.de"],
				hmr: {
					protocol: 'wss',
					// host: 'bwhc-etl.uniklinik-freiburg.de',
					host: 'localhost',
				}
			}
		}
	)
)
      
      // {
      
//       envDir: '../config/env',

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
//           }
//       }
// })
