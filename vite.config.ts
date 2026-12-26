import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
  plugins: [
    frame({
      name: 'Right of Reply',
      shortName: 'Edict',
      description: 'Every law binds both parties. The opposition gets first refusal.',
      bar: '#9a4b23',
      paper: '#faf9f5',
    }),
  ],
})
