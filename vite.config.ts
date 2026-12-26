import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
  plugins: [
    frame({
      name: 'On the Slate',
      shortName: 'Arrears',
      description: 'Every purchase must be paid for with a promise. The rival chooses when to collect.',
      bar: '#215a76',
      paper: '#faf9f5',
    }),
  ],
})
