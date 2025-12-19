import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import cesium from "vite-plugin-cesium";

export default defineConfig({
  plugins: [react(), cesium()],
  server:{
    proxy:{
      '/api':{
        target:'http://y.saoju.net/yyj',
        changeOrigin: true,
        rewrite:(path) => path.replace(/^\/api/, '')
      }
    }
  }
});


// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';
// import path from 'path';

// export default defineConfig({
//   plugins: [react()],
//   resolve: {
//     alias: {
//       '@': path.resolve(__dirname, './src'), // 可选：路径别名
//     },
//   },
//   server: {
//     port: 5173, // 你开发环境的端口
//     proxy: {
//       '/api': {
//         target: 'http://127.0.0.1:8000', // 你的Django或FastAPI后端地址
//         changeOrigin: true,
//         rewrite: (path) => path.replace(/^\/api/, ''), // 移除 /api 前缀
//       },
//     },
//   },
// });
