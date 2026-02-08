import {defineType, defineField, defineArrayMember} from 'sanity'
import {ImageIcon} from '@sanity/icons'

/**
 * Artwork Document Schema
 * 
 * FRONTEND REQUIREMENTS:
 * - CRITICAL fields: _id, title, slug, artist (always include)
 * - HIGH priority: image, images (include in galleries and modals)
 * - MEDIUM priority: year, medium, dimensions, description
 * - LOW priority: price, status (e-commerce only)
 * 
 * ⚠️ IMPORTANT: DO NOT include `slug` in modal gallery queries
 * Slugs create navigation links that interfere with modal behavior
 * See MODAL_GALLERY_FIX.md for details
 * 
 * Standard GROQ projections: see schemaTypes/_standards/fieldStandards.ts
 */
export const artwork = defineType({
  name: 'artwork',
  title: 'Artwork',
  type: 'document',
  icon: ImageIcon,
  fields: [
    // ==========================================
    // REQUIRED FIELDS (CRITICAL PRIORITY)
    // ==========================================
    
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Artwork title - displayed in all views',
      validation: (Rule) => Rule.required(),
      
      // FRONTEND: CRITICAL - Always include in queries
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'URL-friendly identifier for routing',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required().custom(async (slug, context) => {
        if (!slug?.current) return true
        
        const client = context.getClient({apiVersion: '2025-02-05'})
        const id = context.document?._id?.replace(/^drafts\./, '')
        
        const existing = await client.fetch(
          `count(*[_type == "artwork" && slug.current == $slug && _id != $id])`,
          {slug: slug.current, id}
        )
        
        return existing === 0 || 'Slug already exists for another artwork'
      }),
      
      // FRONTEND: CRITICAL - Required for detail page routing
      // ⚠️ WARNING: DO NOT include in modal gallery queries
      // Query as: "slug": slug.current
    }),
    defineField({
      name: 'artist',
      title: 'Artist',
      type: 'reference',
      description: 'Artist who created this artwork',
      to: [{type: 'artist'}],
      validation: (Rule) => Rule.required(),
      
      // FRONTEND: CRITICAL - Always dereference with artist info
      // Minimal: artist->{_id, name}
      // With detail: artist->{_id, name, "slug": slug.current}
    }),
    
    // ==========================================
    // HIGH PRIORITY OPTIONAL FIELDS
    // ==========================================
    
    defineField({
      name: 'image',
      title: 'Main Artwork Image',
      type: 'image',
      description: 'Primary image displayed in listings and previews',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
          description: 'Describe the artwork for screen readers',
        }),
      ],
      
      // FRONTEND: HIGH - Include in all user-facing views
      // Query as: image{asset->{_id, url, metadata{lqip, dimensions}}, alt}
    }),
    defineField({
      name: 'images',
      title: 'Image Gallery',
      type: 'array',
      description: 'Additional images for the artwork modal gallery',
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              type: 'string',
              title: 'Alternative Text',
              description: 'Describe this image for screen readers',
            }),
          ],
        }),
      ],
      
      // FRONTEND: HIGH - Include in modal/detail views with galleries
      // Query as: images[]{asset->{_id, url, metadata{lqip, dimensions}}, alt, _key}
    }),
    
    // ==========================================
    // MEDIUM PRIORITY FIELDS
    // ==========================================
    
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      description: 'Year the artwork was created',
      validation: (Rule) => Rule.min(1900).max(new Date().getFullYear() + 1),
      
      // FRONTEND: MEDIUM - Include in detail views and artwork cards
    }),
    defineField({
      name: 'medium',
      title: 'Medium',
      type: 'string',
      description: 'Art medium (e.g., Oil on canvas, Watercolor)',
      placeholder: 'e.g., Oil on canvas',
      
      // FRONTEND: MEDIUM - Include in detail/modal views
    }),
    defineField({
      name: 'dimensions',
      title: 'Dimensions',
      type: 'string',
      description: 'Physical dimensions of the artwork',
      placeholder: 'e.g., 120 × 80 cm',
      
      // FRONTEND: MEDIUM - Include in detail/modal views
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Detailed description of the artwork',
      rows: 4,
      
      // FRONTEND: MEDIUM - Include in detail/modal views
    }),
    
    // ==========================================
    // LOW PRIORITY FIELDS (E-COMMERCE)
    // ==========================================
    
    defineField({
      name: 'price',
      title: 'Price',
      type: 'number',
      description: 'Price in your currency (e.g., EUR, USD)',
      validation: (Rule) => Rule.min(0),
      
      // FRONTEND: LOW - Include only in e-commerce contexts
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      description: 'Current availability status',
      options: {
        list: [
          {title: 'For Sale', value: 'sale'},
          {title: 'Sold', value: 'sold'},
        ],
        layout: 'radio',
      },
      initialValue: 'sale',
      
      // FRONTEND: LOW - Include only in e-commerce contexts
    }),
    defineField({
      name: 'featured',
      title: 'Featured Artwork',
      type: 'boolean',
      description: 'Show in featured galleries and sliders',
      initialValue: false,
      
      // FRONTEND: MEDIUM - Used for filtering and badges
      // Query filter: *[_type == "artwork" && featured == true]
    }),
  ],
  preview: {
    select: {
      title: 'title',
      artistName: 'artist.name',
      media: 'image',
      year: 'year',
    },
    prepare({title, artistName, media, year}) {
      return {
        title,
        subtitle: `${artistName || 'Unknown Artist'}${year ? ` (${year})` : ''}`,
        media,
      }
    },
  },
})
