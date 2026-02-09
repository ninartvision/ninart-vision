import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Ninart Vision',

  projectId: '8t5h923j',
  dataset: 'production',

  plugins: [
    structureTool(),   // ✅ ეს აბრუნებს Content / Desk-ს
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
})
