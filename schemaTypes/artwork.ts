import { defineType, defineField, defineArrayMember } from 'sanity'
import { ImageIcon } from '@sanity/icons'

export const artwork = defineType({
  name: 'artwork',
  title: 'Artwork',
  type: 'document',
  icon: ImageIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'details', title: 'Details'},
    {name: 'seo', title: 'SEO & Discovery'},
  ],

  fields: [
    // =============================
    // BASIC INFO
    // =============================
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: Rule => Rule.required(),
    }),

    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: Rule => Rule.required(),
    }),

    defineField({
      name: 'artist',
      title: 'Artist',
      type: 'reference',
      to: [{ type: 'artist' }],
      validation: Rule => Rule.required(),
    }),

    // =============================
    // DISPLAY ORDER (IMPORTANT)
    // =============================
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Lower number = appears first on the website',
      initialValue: 999,
      validation: Rule =>
        Rule.integer().min(0).warning('Order should be 0 or greater'),
    }),

    // =============================
    // DESCRIPTIONS
    // =============================
    defineField({
      name: 'shortDescription',
      title: 'Short Description',
      type: 'text',
      rows: 2,
      validation: Rule =>
        Rule.max(150).warning('Keep under 150 characters'),
    }),

    defineField({
      name: 'description',
      title: 'Full Description',
      type: 'text',
      rows: 6,
      validation: Rule =>
        Rule.min(20).warning('Consider adding a longer description'),
    }),

    // =============================
    // IMAGES
    // =============================
    defineField({
      name: 'image',
      title: 'Main Image',
      type: 'image',
      options: { hotspot: true },
      validation: Rule => Rule.required(),
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          validation: Rule =>
            Rule.required()
              .min(10)
              .max(200)
              .error('Alt text is required (10–200 chars)'),
        }),
      ],
    }),

    defineField({
      name: 'images',
      title: 'Image Gallery',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              validation: Rule =>
                Rule.required()
                  .min(10)
                  .max(200),
            }),
          ],
        }),
      ],
    }),

    // =============================
    // DETAILS
    // =============================
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
    }),

    defineField({
      name: 'medium',
      title: 'Medium',
      type: 'string',
    }),

    defineField({
      name: 'dimensions',
      title: 'Dimensions',
      type: 'string',
    }),

    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
    }),

    // =============================
    // STATUS & VISIBILITY
    // =============================
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'Draft', value: 'draft' },
          { title: 'Published', value: 'published' },
          { title: 'Sold', value: 'sold' },
          { title: 'Hidden', value: 'hidden' },
        ],
        layout: 'radio',
      },
      initialValue: 'draft',
      validation: Rule => Rule.required(),
    }),

    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
      initialValue: false,
    }),

    defineField({
      name: 'price',
      title: 'Price',
      type: 'number',
      validation: Rule => Rule.min(0),
    }),

    // =============================
    // SEO
    // =============================
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'seoMeta',
      group: 'seo',
    }),
  ],

  // =============================
  // STUDIO LIST PREVIEW
  // =============================
  preview: {
    select: {
      title: 'title',
      artistName: 'artist.name',
      media: 'image',
      year: 'year',
      status: 'status',
      order: 'order',
    },
    prepare({ title, artistName, media, year, status, order }) {
      const orderLabel =
        typeof order === 'number' ? `#${order}` : '#—'

      const statusLabel =
        status === 'draft'
          ? 'Draft'
          : status === 'hidden'
          ? 'Hidden'
          : status === 'sold'
          ? 'Sold'
          : 'Published'

      return {
        title: `${orderLabel} ${title}`,
        subtitle: `${artistName || 'Unknown Artist'}${year ? ` (${year})` : ''} · ${statusLabel}`,
        media,
      }
    },
  },
})
