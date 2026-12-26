import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
  plugins: [
    frame({
      name: 'Borrowed Tomorrow',
      shortName: 'Arrears',
      description: 'Keep a settlement solvent on borrowed resources.',
      bar: '#215a76',
      paper: '#faf9f5',
    }),
  ],
})
