import {defineType, defineField, defineArrayMember} from 'sanity'
import {PlayIcon} from '@sanity/icons'

export const slider = defineType({
  name: 'slider',
  title: 'Slider',
  type: 'document',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Slider Title',
      type: 'string',
      description: 'Internal name for this slider',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slides',
      title: 'Slides',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'slide',
          fields: [
            defineField({
              name: 'image',
              title: 'Image',
              type: 'image',
              options: {hotspot: true},
              validation: (Rule) => Rule.required(),
              fields: [
                defineField({
                  name: 'alt',
                  type: 'string',
                  title: 'Alternative Text',
                  validation: (Rule) => Rule.required(),
                }),
              ],
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
            defineField({
              name: 'link',
              title: 'Link (Optional)',
              type: 'object',
              fields: [
                defineField({
                  name: 'linkType',
                  title: 'Link Type',
                  type: 'string',
                  options: {
                    list: [
                      {title: 'Internal Page', value: 'internal'},
                      {title: 'External URL', value: 'external'},
                      {title: 'No Link', value: 'none'},
                    ],
                    layout: 'radio',
                  },
                  initialValue: 'none',
                }),
                defineField({
                  name: 'internalLink',
                  title: 'Internal Link',
                  type: 'reference',
                  to: [{type: 'page'}, {type: 'artist'}, {type: 'artwork'}],
                  hidden: ({parent}) => parent?.linkType !== 'internal',
                }),
                defineField({
                  name: 'externalUrl',
                  title: 'External URL',
                  type: 'url',
                  validation: (Rule) =>
                    Rule.uri({
                      scheme: ['http', 'https'],
                    }),
                  hidden: ({parent}) => parent?.linkType !== 'external',
                }),
              ],
            }),
          ],
          preview: {
            select: {
              media: 'image',
              caption: 'caption',
            },
            prepare({media, caption}) {
              return {
                title: caption || 'Untitled Slide',
                media,
              }
            },
          },
        }),
      ],
      validation: (Rule) => Rule.min(1).error('Add at least one slide'),
    }),
    defineField({
      name: 'settings',
      title: 'Settings',
      type: 'object',
      fields: [
        defineField({
          name: 'autoplay',
          title: 'Autoplay',
          type: 'boolean',
          description: 'Automatically advance slides',
          initialValue: false,
        }),
        defineField({
          name: 'interval',
          title: 'Autoplay Interval (seconds)',
          type: 'number',
          validation: (Rule) => Rule.min(2).max(30),
          initialValue: 5,
          hidden: ({parent}) => !parent?.autoplay,
        }),
        defineField({
          name: 'loop',
          title: 'Loop',
          type: 'boolean',
          description: 'Return to first slide after last',
          initialValue: true,
        }),
        defineField({
          name: 'showDots',
          title: 'Show Navigation Dots',
          type: 'boolean',
          initialValue: true,
        }),
        defineField({
          name: 'showArrows',
          title: 'Show Navigation Arrows',
          type: 'boolean',
          initialValue: true,
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      slideCount: 'slides',
    },
    prepare({title, slideCount}) {
      const count = Array.isArray(slideCount) ? slideCount.length : 0
      return {
        title,
        subtitle: `${count} slide${count !== 1 ? 's' : ''}`,
        media: PlayIcon,
      }
    },
  },
})
