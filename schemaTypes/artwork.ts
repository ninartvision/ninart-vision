import {defineType, defineField, defineArrayMember} from 'sanity'
import {ImageIcon} from '@sanity/icons'

/**
 * Artwork Document Schema
 * 
 * Complete control center for artwork content management.
 * 
 * CORE FIELDS:
 * - title, slug: Identity and routing
 * - artist: Reference to artist document
 * - image, images: Visual content (main image + gallery)
 * - shortDescription, description: Text content (brief to detailed)
 * - year, medium, dimensions: artwork specifications
 * - category: Style/type categorization
 * - status: Visibility & availability (draft/published/sold/hidden)
 * - price: Optional pricing
 * - featured: Homepage/special section highlighting
 * 
 * FRONTEND REQUIREMENTS:
 * - CRITICAL fields: _id, title, slug, artist (always include)
 * - HIGH priority: shortDescription, image, images (include in galleries and modals)
 * - MEDIUM priority: year, medium, dimensions, description, category, status
 * - LOW priority: price (e-commerce only)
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
      name: 'shortDescription',
      title: 'Short Description',
      type: 'text',
      description: 'Brief 1-2 line description of the artwork',
      rows: 2,
      validation: (Rule) => Rule.max(150).warning('Keep under 150 characters for best display'),
      
      // FRONTEND: HIGH - Include in artwork cards and gallery views
      // Short description appearing with artwork title
    }),
    defineField({
      name: 'image',
      title: 'Main Artwork Image',
      type: 'image',
      description: 'Primary image displayed in listings and previews - REQUIRED',
      options: {hotspot: true},
      validation: (Rule) => Rule.required().custom((image) => {
        if (!image?.asset) {
          return 'Artwork image is required. Please upload an image.'
        }
        return true
      }).error('Artwork image is required for publication'),
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
          description: 'Describe the artwork for screen readers (required for accessibility)',
          placeholder: 'e.g., Abstract painting with bold red and blue strokes',
          validation: (Rule) =>
            Rule.required()
              .min(10)
              .max(200)
              .error('Alt text is required and should be 10-200 characters'),
        }),
        defineField({
          name: 'title',
          type: 'string',
          title: 'Image Title',
          description: 'Optional title for the image (appears on hover)',
          placeholder: 'e.g., Artwork Title - Artist Name',
          validation: (Rule) => Rule.max(100),
        }),
      ],
      
      // FRONTEND: CRITICAL - Required in all user-facing views
      // Query as: image{asset->{_id, url, metadata{lqip, dimensions}}, alt, title}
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
              validation: (Rule) =>
                Rule.required()
                  .min(10)
                  .max(200)
                  .error('Alt text is required for all gallery images'),
            }),
            defineField({
              name: 'title',
              type: 'string',
              title: 'Image Title',
              description: 'Optional title for this gallery image',
              validation: (Rule) => Rule.max(100),
            }),
          ],
        }),
      ],
      
      // FRONTEND: HIGH - Include in modal/detail views with galleries
      // Query as: images[]{asset->{_id, url, metadata{lqip, dimensions}}, alt, title, _key}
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
      name: 'category',
      title: 'Category/Style',
      type: 'string',
      description: 'Artwork category or style (e.g., Abstract, Landscape, Portrait)',
      placeholder: 'e.g., Abstract Expressionism',
      
      // FRONTEND: MEDIUM - Include for filtering and categorization
    }),
    defineField({
      name: 'description',
      title: 'Full Description',
      type: 'text',
      description: 'Detailed description of the artwork, story, and inspiration',
      rows: 6,
      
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
      description: 'Publication and availability status',
      options: {
        list: [
          {title: 'Draft - Not visible', value: 'draft'},
          {title: 'Published - Live on website', value: 'published'},
          {title: 'Sold - Marked as sold', value: 'sold'},
          {title: 'Hidden - Temporarily hidden', value: 'hidden'},
        ],
        layout: 'radio',
      },
      initialValue: 'draft',
      validation: (Rule) => Rule.required(),
      
      // FRONTEND: MEDIUM - Use for filtering visible content
      // Query filter: *[_type == "artwork" && status in ["published", "sold"]]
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
    
    // ==========================================
    // DISPLAY CONTROL
    // ==========================================
    
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Control the display order of artworks (lower numbers appear first). Leave empty for automatic ordering.',
      placeholder: 'e.g., 1, 2, 3...',
      validation: (Rule) => 
        Rule.integer()
          .min(0)
          .warning('Order should be 0 or greater'),
      
      // FRONTEND: MEDIUM - Use for manual sorting control
      // Query order: | order(coalesce(order, 999) asc, _createdAt desc)
      // This ensures:
      // - Artworks WITH order values appear first (sorted by order number)
      // - Artworks WITHOUT order values appear last (sorted by creation date)
    }),
  ],
  preview: {
    select: {
      title: 'title',
      artistName: 'artist.name',
      media: 'image',
      year: 'year',
      status: 'status',
    },
    prepare({title, artistName, media, year, status}) {
      const statusLabel = status === 'draft' ? ' (Draft)' : status === 'hidden' ? ' (Hidden)' : status === 'sold' ? ' (Sold)' : ''
      
      return {
        title: title + statusLabel,
        subtitle: `${artistName || 'Unknown Artist'}${year ? ` (${year})` : ''}`,
        media,
      }
    },
  },
})
