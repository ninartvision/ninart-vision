import {defineType, defineField} from 'sanity'
import {UserIcon} from '@sanity/icons'

export const artist = defineType({
  name: 'artist',
  title: 'Artist',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Artist Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required().custom(async (slug, context) => {
        if (!slug?.current) return true
        
        const client = context.getClient({apiVersion: '2025-02-05'})
        const id = context.document?._id?.replace(/^drafts\./, '')
        
        const existing = await client.fetch(
          `count(*[_type == "artist" && slug.current == $slug && _id != $id])`,
          {slug: slug.current, id}
        )
        
        return existing === 0 || 'Slug already exists for another artist'
      }),
    }),
    defineField({
      name: 'image',
      title: 'Profile Image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
          validation: (Rule) => Rule.required().error('Alt text is required for accessibility'),
        }),
      ],
    }),
    defineField({
      name: 'bio',
      title: 'About',
      type: 'text',
      rows: 6,
    }),
    defineField({
      name: 'style',
      title: 'Artistic Style',
      type: 'string',
      description: 'Primary artistic style or movement (e.g., Contemporary Abstract, Impressionist)',
      placeholder: 'e.g., Contemporary Abstract & Impressionist',
    }),
    defineField({
      name: 'featured',
      title: 'Featured Artist',
      type: 'boolean',
      description: 'Show this artist in featured sections',
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: 'name',
      media: 'image',
      featured: 'featured',
    },
    prepare({title, media, featured}) {
      return {
        title,
        subtitle: featured ? 'Featured Artist' : 'Artist',
        media,
      }
    },
  },
})
