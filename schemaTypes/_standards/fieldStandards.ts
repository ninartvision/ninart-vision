/**
 * ========================================
 * SANITY FIELD STANDARDS
 * Defines which fields are required for frontend rendering
 * Last updated: 2026-02-08
 * ========================================
 */

/**
 * Field Priority Levels
 * - CRITICAL: Must always be included in queries, app breaks without it
 * - HIGH: Should always be included for proper UX
 * - MEDIUM: Include in detail views, optional in lists
 * - LOW: Include only when specifically needed
 */

export const FIELD_PRIORITY = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
} as const;

/**
 * Artist Document Field Requirements
 */
export const ARTIST_FIELDS = {
  // System fields (always auto-included)
  _id: { priority: FIELD_PRIORITY.CRITICAL, type: 'string', auto: true },
  _type: { priority: FIELD_PRIORITY.CRITICAL, type: 'string', auto: true },
  _createdAt: { priority: FIELD_PRIORITY.LOW, type: 'datetime', auto: true },
  _updatedAt: { priority: FIELD_PRIORITY.LOW, type: 'datetime', auto: true },
  
  // Content fields
  name: { 
    priority: FIELD_PRIORITY.CRITICAL, 
    type: 'string', 
    required: true,
    description: 'Artist display name - required for all views'
  },
  slug: { 
    priority: FIELD_PRIORITY.CRITICAL, 
    type: 'slug', 
    required: true,
    description: 'URL identifier - required for routing'
  },
  image: { 
    priority: FIELD_PRIORITY.HIGH, 
    type: 'image', 
    required: false,
    description: 'Profile image - strongly recommended, include with asset projection'
  },
  bio: { 
    priority: FIELD_PRIORITY.HIGH, 
    type: 'text', 
    required: false,
    description: 'Artist biography - include in detail views and artist cards with bio toggle'
  },
  style: { 
    priority: FIELD_PRIORITY.HIGH, 
    type: 'string', 
    required: false,
    description: 'Artistic style - include in artist cards and detail pages'
  },
  featured: { 
    priority: FIELD_PRIORITY.MEDIUM, 
    type: 'boolean', 
    required: false,
    description: 'Featured flag - used for filtering, include in list queries'
  },
} as const;

/**
 * Artwork Document Field Requirements
 */
export const ARTWORK_FIELDS = {
  // System fields
  _id: { priority: FIELD_PRIORITY.CRITICAL, type: 'string', auto: true },
  _type: { priority: FIELD_PRIORITY.CRITICAL, type: 'string', auto: true },
  
  // Content fields
  title: { 
    priority: FIELD_PRIORITY.CRITICAL, 
    type: 'string', 
    required: true,
    description: 'Artwork title - required for all views'
  },
  slug: { 
    priority: FIELD_PRIORITY.CRITICAL, 
    type: 'slug', 
    required: true,
    description: 'URL identifier - DO NOT include in modal galleries (causes navigation conflicts)'
  },
  artist: { 
    priority: FIELD_PRIORITY.CRITICAL, 
    type: 'reference', 
    required: true,
    description: 'Artist reference - dereference with artist->{_id, name} minimum'
  },
  image: { 
    priority: FIELD_PRIORITY.HIGH, 
    type: 'image', 
    required: false,
    description: 'Main artwork image - include with asset projection and alt text'
  },
  images: { 
    priority: FIELD_PRIORITY.HIGH, 
    type: 'array', 
    required: false,
    description: 'Gallery images - required for modal views with image galleries'
  },
  year: { 
    priority: FIELD_PRIORITY.MEDIUM, 
    type: 'number', 
    required: false,
    description: 'Creation year - include in detail views and cards'
  },
  medium: { 
    priority: FIELD_PRIORITY.MEDIUM, 
    type: 'string', 
    required: false,
    description: 'Art medium - include in detail views'
  },
  dimensions: { 
    priority: FIELD_PRIORITY.MEDIUM, 
    type: 'string', 
    required: false,
    description: 'Physical dimensions - include in detail views'
  },
  description: { 
    priority: FIELD_PRIORITY.MEDIUM, 
    type: 'text', 
    required: false,
    description: 'Artwork description - include in detail/modal views'
  },
  price: { 
    priority: FIELD_PRIORITY.LOW, 
    type: 'number', 
    required: false,
    description: 'Price - include only in e-commerce contexts'
  },
  status: { 
    priority: FIELD_PRIORITY.LOW, 
    type: 'string', 
    required: false,
    description: 'Sale status - include only in e-commerce contexts'
  },
  featured: { 
    priority: FIELD_PRIORITY.MEDIUM, 
    type: 'boolean', 
    required: false,
    description: 'Featured flag - used for filtering'
  },
} as const;

/**
 * Standard GROQ Projections by Context
 */
export const GROQ_PROJECTIONS = {
  
  // ==========================================
  // ARTIST PROJECTIONS
  // ==========================================
  
  ARTIST_MINIMAL: `
    _id,
    name
  `,
  
  ARTIST_CARD: `
    _id,
    name,
    "slug": slug.current,
    style,
    featured,
    image{
      asset->{_id, url, metadata{lqip, dimensions}},
      alt
    }
  `,
  
  ARTIST_CARD_WITH_BIO: `
    _id,
    name,
    "slug": slug.current,
    bio,
    style,
    featured,
    image{
      asset->{_id, url, metadata{lqip, dimensions}},
      alt
    }
  `,
  
  ARTIST_DETAIL: `
    _id,
    _type,
    name,
    "slug": slug.current,
    bio,
    style,
    featured,
    image{
      asset->{
        _id,
        url,
        metadata{
          lqip,
          dimensions,
          palette{
            dominant{background, foreground}
          }
        }
      },
      alt,
      hotspot
    }
  `,
  
  // ==========================================
  // ARTWORK PROJECTIONS
  // ==========================================
  
  ARTWORK_GRID: `
    _id,
    title,
    year,
    image{
      asset->{_id, url, metadata{lqip, dimensions}},
      alt
    },
    artist->{_id, name}
  `,
  
  ARTWORK_MODAL: `
    _id,
    title,
    year,
    medium,
    dimensions,
    description,
    image{
      asset->{_id, url, metadata{lqip, dimensions}},
      alt
    },
    images[]{
      asset->{_id, url, metadata{lqip, dimensions}},
      alt,
      _key
    },
    artist->{_id, name, "slug": slug.current}
  `,
  
  ARTWORK_DETAIL: `
    _id,
    _type,
    title,
    "slug": slug.current,
    year,
    medium,
    dimensions,
    description,
    price,
    status,
    featured,
    image{
      asset->{_id, url, metadata{lqip, dimensions, palette}},
      alt,
      hotspot
    },
    images[]{
      asset->{_id, url, metadata{lqip, dimensions}},
      alt,
      _key
    },
    artist->{
      _id,
      name,
      "slug": slug.current,
      bio,
      image{asset->{url}, alt}
    }
  `,
  
} as const;

/**
 * Field validation helper
 * Use this to validate query results contain required fields
 */
export function validateFields(
  data: any,
  requiredFields: string[],
  context: string = 'Data'
): boolean {
  if (!data || typeof data !== 'object') {
    console.error(`${context}: Invalid data - not an object`);
    return false;
  }
  
  const missing: string[] = [];
  
  requiredFields.forEach(field => {
    const hasField = field in data;
    if (!hasField) {
      missing.push(field);
    }
  });
  
  if (missing.length > 0) {
    console.error(`${context}: Missing required fields:`, missing);
    return false;
  }
  
  return true;
}

/**
 * Get required fields by priority
 */
export function getFieldsByPriority(
  fields: typeof ARTIST_FIELDS | typeof ARTWORK_FIELDS,
  minPriority: keyof typeof FIELD_PRIORITY = 'HIGH'
): string[] {
  const priorityOrder = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  const minIndex = priorityOrder.indexOf(minPriority);
  
  return Object.entries(fields)
    .filter(([_, config]) => {
      const fieldPriorityIndex = priorityOrder.indexOf(
        config.priority.toUpperCase()
      );
      return fieldPriorityIndex <= minIndex;
    })
    .map(([fieldName]) => fieldName);
}
