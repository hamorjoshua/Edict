import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
  plugins: [
    frame({
      name: 'The Kingdom of Unintended Consequences',
      shortName: 'Edict',
      description: 'Twenty-five years of laws that cannot be repealed.',
      bar: '#9a4b23',
      paper: '#faf9f5',
    }),
  ],
})
