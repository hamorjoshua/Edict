import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
  plugins: [
    frame({
      name: 'The Kingdom of Unintended Consequences',
      shortName: 'Edict',
      description: 'Rule for twelve years. Pass laws that expire and live with effects that last.',
      bar: '#9a4b23',
      paper: '#faf9f5',
    }),
  ],
})
