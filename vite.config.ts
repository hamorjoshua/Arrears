import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
  plugins: [
    frame({
      name: 'Borrowed Tomorrow',
      shortName: 'Arrears',
      description: 'Keep a settlement solvent on borrowed resources.',
      bar: '#102b39',
      paper: '#eaf1f3',
    }),
  ],
})
