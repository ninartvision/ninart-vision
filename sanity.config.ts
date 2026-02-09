import {defineConfig} from 'sanity'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Ninart Vision',

  projectId: '8t5h923j',
  dataset: 'production',

  plugins: [
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
})
