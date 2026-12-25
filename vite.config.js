import { copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: 'include-demo',
      apply: 'build',
      writeBundle({ dir }) {
        // Share the walkthrough with GitHub Pages without copying its index.html.
        for (const file of ['demo.html', 'demo.mp4', 'demo.vtt']) {
          copyFileSync(new URL('./docs/' + file, import.meta.url), join(dir, file))
        }
      },
    },
  ],
  base: './',
  build: { target: 'es2021' },
})
