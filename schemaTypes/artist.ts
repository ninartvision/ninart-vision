import {defineType, defineField} from 'sanity'
import {UserIcon} from '@sanity/icons'

/**
 * Artist Document Schema
 * 
 * FRONTEND REQUIREMENTS:
 * - CRITICAL fields: _id, name, slug (always include)
 * - HIGH priority: shortDescription, subtitle, image, bio, style (include in most views)
 * - MEDIUM priority: featured (filtering only)
 * 
 * Standard GROQ projections: see schemaTypes/_standards/fieldStandards.ts
 */
export const artist = defineType({
  name: 'artist',
  title: 'Artist',
  type: 'document',
  icon: UserIcon,
  fields: [
    // ==========================================
    // REQUIRED FIELDS (CRITICAL PRIORITY)
    // ==========================================
    
    defineField({
      name: 'name',
      title: 'Artist Name',
      type: 'string',
      description: 'Full artist name - displayed in all views',
      validation: (Rule) => Rule.required(),
      
      // FRONTEND: CRITICAL - Always include in queries
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'URL-friendly identifier for routing',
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
      
      // FRONTEND: CRITICAL - Required for routing to detail pages
      // Query as: "slug": slug.current
    }),
    
    // ==========================================
    // HIGH PRIORITY OPTIONAL FIELDS
    // ==========================================
    
    defineField({
      name: 'shortDescription',
      title: 'Short Description',
      type: 'text',
      description: 'Brief 1-2 line description of the artist',
      rows: 2,
      validation: (Rule) => Rule.max(150).warning('Keep under 150 characters for best display'),
      
      // FRONTEND: HIGH - Include in artist cards and listings
      // Short description appearing under artist name
    }),
    defineField({
      name: 'subtitle',
      title: 'Subtitle',
      type: 'string',
      description: 'Short description displayed under artist avatar (e.g., "Georgian Impressionist")',
      placeholder: 'e.g., Contemporary Abstract Artist',
      validation: (Rule) => Rule.max(60).warning('Keep under 60 characters for best display'),
      
      // FRONTEND: HIGH - Include in artist cards and avatar displays
      // This appears as the subtitle under the artist name/avatar
    }),
    defineField({
      name: 'image',
      title: 'Artist Photo',
      type: 'image',
      description: 'Artist profile photo - displayed in cards and detail pages',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
          description: 'Describe the image for screen readers',
          validation: (Rule) => Rule.required().error('Alt text is required for accessibility'),
        }),
      ],
      
      // FRONTEND: HIGH - Include in all user-facing views
      // Query as: image{asset->{_id, url, metadata{lqip, dimensions}}, alt}
    }),
    defineField({
      name: 'bio',
      title: 'About',
      type: 'text',
      description: 'Artist biography - displayed in detail pages and bio-enabled cards',
      rows: 6,
      
      // FRONTEND: HIGH - Include in detail views and artist cards with bio toggle
      // Often omitted from simple list views for performance
    }),
    defineField({
      name: 'style',
      title: 'Artistic Style',
      type: 'string',
      description: 'Primary artistic style or movement (e.g., Contemporary Abstract, Impressionist)',
      placeholder: 'e.g., Contemporary Abstract & Impressionist',
      
      // FRONTEND: HIGH - Include in artist cards and detail pages
      // Provides important context for viewers
    }),
    
    // ==========================================
    // MEDIUM PRIORITY FIELDS
    // ==========================================
    
    defineField({
      name: 'featured',
      title: 'Featured Artist',
      type: 'boolean',
      description: 'Show this artist in featured sections',
      initialValue: false,
      
      // FRONTEND: MEDIUM - Used primarily for filtering
      // Query filter: *[_type == "artist" && featured == true]
      // Include field to show featured badges in UI
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'subtitle',
      media: 'image',
      featured: 'featured',
    },
    prepare({title, subtitle, media, featured}) {
      return {
        title,
        subtitle: subtitle || (featured ? 'Featured Artist' : 'Artist'),
        media,
      }
    },
  },
})
