/**
 * ========================================
 * CANONICAL GROQ QUERIES
 * Single source of truth for ALL frontend data fetching
 * Last updated: 2026-02-08
 * ========================================
 *
 * RULES:
 * 1. Sanity is the ONLY data source — no hardcoded data or fallbacks
 * 2. ALL queries exclude drafts: !(_id in path("drafts.**"))
 * 3. ALL queries filter by status where applicable
 * 4. Images always include: asset->{_id, url, metadata{lqip, dimensions}}, alt, title
 * 5. Slug is always projected as string: "slug": slug.current
 * 6. NO slug in modal/gallery contexts (prevents navigation interference)
 * 7. Missing fields return null — never generate placeholder data
 *
 * IMAGE PROJECTION STANDARD:
 *   image{
 *     asset->{_id, url, metadata{lqip, dimensions}},
 *     alt,
 *     title
 *   }
 */

// ============================================
// ARTIST QUERIES
// ============================================

/**
 * ALL ARTISTS — List/Grid Page
 *
 * Fetches all published artists with card-level data.
 * Excludes bio for performance — use ARTIST_DETAIL for full content.
 *
 * Usage: /artists page, artist directory
 * Params: none
 */
export const ALL_ARTISTS_QUERY = `
*[_type == "artist" && status == "published" && !(_id in path("drafts.**"))] | order(name asc) {
  _id,
  name,
  "slug": slug.current,
  shortDescription,
  subtitle,
  specialty,
  style,
  featured,
  image{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title
  },
  "artworkCount": count(*[_type == "artwork" && artist._ref == ^._id && status in ["published", "sold"] && !(_id in path("drafts.**"))])
}
`

/**
 * FEATURED ARTISTS — Homepage
 *
 * Fetches published & featured artists only.
 * Includes bio for homepage cards with showBio toggle.
 *
 * Usage: Homepage featured artist sections
 * Params: none
 */
export const FEATURED_ARTISTS_QUERY = `
*[_type == "artist" && featured == true && status == "published" && !(_id in path("drafts.**"))] | order(name asc) [0...6] {
  _id,
  name,
  "slug": slug.current,
  shortDescription,
  subtitle,
  specialty,
  bio,
  style,
  image{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title
  }
}
`

/**
 * SINGLE ARTIST — Detail Page
 *
 * Full artist data for individual artist pages.
 * Includes gallery images and artwork count.
 *
 * Usage: /artists/[slug]
 * Params: { slug: string }
 */
export const ARTIST_DETAIL_QUERY = `
*[_type == "artist" && slug.current == $slug && status == "published" && !(_id in path("drafts.**"))][0] {
  _id,
  _type,
  name,
  "slug": slug.current,
  shortDescription,
  subtitle,
  specialty,
  bio,
  style,
  featured,
  status,
  image{
    asset->{
      _id,
      url,
      metadata{lqip, dimensions, palette{dominant{background, foreground}}}
    },
    alt,
    title,
    hotspot
  },
  gallery[]{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title,
    _key
  },
  "artworkCount": count(*[_type == "artwork" && artist._ref == ^._id && status in ["published", "sold"] && !(_id in path("drafts.**"))])
}
`

/**
 * ARTIST WITH ARTWORKS — Detail Page + Gallery
 *
 * Full artist data with all their artworks.
 * Uses order field for manual sorting control.
 *
 * Usage: Artist profile pages showing artwork gallery
 * Params: { slug: string }
 */
export const ARTIST_WITH_ARTWORKS_QUERY = `
*[_type == "artist" && slug.current == $slug && status == "published" && !(_id in path("drafts.**"))][0] {
  _id,
  _type,
  name,
  "slug": slug.current,
  shortDescription,
  subtitle,
  specialty,
  bio,
  style,
  featured,
  status,
  image{
    asset->{
      _id,
      url,
      metadata{lqip, dimensions, palette{dominant{background, foreground}}}
    },
    alt,
    title,
    hotspot
  },
  gallery[]{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title,
    _key
  },
  "artworks": *[_type == "artwork" && artist._ref == ^._id && status in ["published", "sold"] && !(_id in path("drafts.**"))] | order(coalesce(order, 999) asc, year desc, _createdAt desc) {
    _id,
    title,
    shortDescription,
    year,
    medium,
    dimensions,
    description,
    category,
    order,
    status,
    price,
    image{
      asset->{_id, url, metadata{lqip, dimensions}},
      alt,
      title
    },
    images[]{
      asset->{_id, url, metadata{lqip, dimensions}},
      alt,
      title,
      _key
    }
  }
}
`

// ============================================
// ARTWORK QUERIES
// ============================================

/**
 * GALLERY FEATURED — Homepage/Featured Gallery
 *
 * Featured artworks for galleries and homepage sections.
 * ⚠️ NO slug field — prevents navigation interference with modals.
 *
 * Usage: Homepage gallery, featured sections
 * Params: { limit: number }
 */
export const GALLERY_FEATURED_QUERY = `
*[_type == "artwork" && featured == true && status in ["published", "sold"] && !(_id in path("drafts.**"))] | order(_createdAt desc) [0...$limit] {
  _id,
  title,
  shortDescription,
  year,
  medium,
  dimensions,
  category,
  description,
  price,
  status,
  image{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title
  },
  images[]{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title,
    _key
  },
  artist->{_id, name}
}
`

/**
 * GALLERY BY ARTIST — Filtered Gallery
 *
 * Artworks from a specific artist for gallery contexts.
 * ⚠️ NO slug field — prevents navigation interference with modals.
 *
 * Usage: Artist-filtered galleries, modal views
 * Params: { artistId: string, limit: number }
 */
export const GALLERY_BY_ARTIST_QUERY = `
*[_type == "artwork" && artist._ref == $artistId && status in ["published", "sold"] && !(_id in path("drafts.**"))] | order(coalesce(order, 999) asc, year desc) [0...$limit] {
  _id,
  title,
  shortDescription,
  year,
  medium,
  dimensions,
  category,
  description,
  price,
  status,
  image{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title
  },
  images[]{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title,
    _key
  }
}
`

/**
 * ARTWORK DETAIL — Single Artwork Page
 *
 * Full artwork data for dedicated detail pages.
 * Includes slug for routing on detail pages.
 *
 * Usage: /artworks/[slug]
 * Params: { slug: string }
 */
export const ARTWORK_DETAIL_QUERY = `
*[_type == "artwork" && slug.current == $slug && status in ["published", "sold"] && !(_id in path("drafts.**"))][0] {
  _id,
  _type,
  title,
  "slug": slug.current,
  shortDescription,
  year,
  medium,
  dimensions,
  category,
  description,
  price,
  status,
  featured,
  order,
  image{
    asset->{_id, url, metadata{lqip, dimensions, palette}},
    alt,
    title,
    hotspot
  },
  images[]{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title,
    _key
  },
  artist->{
    _id,
    name,
    "slug": slug.current,
    bio,
    image{asset->{_id, url}, alt, title}
  }
}
`

// ============================================
// ARTICLE QUERIES
// ============================================

/**
 * ALL ARTICLES — List Page
 *
 * Published articles sorted by date.
 *
 * Usage: /articles, /news
 * Params: none
 */
export const ALL_ARTICLES_QUERY = `
*[_type == "article" && status == "published" && !(_id in path("drafts.**"))] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  category,
  publishedAt,
  featured,
  mainImage{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title
  }
}
`

/**
 * ARTICLE DETAIL — Single Article Page
 *
 * Full article content with related artists/artworks.
 *
 * Usage: /articles/[slug]
 * Params: { slug: string }
 */
export const ARTICLE_DETAIL_QUERY = `
*[_type == "article" && slug.current == $slug && status == "published" && !(_id in path("drafts.**"))][0] {
  _id,
  _type,
  title,
  "slug": slug.current,
  excerpt,
  category,
  publishedAt,
  featured,
  status,
  content,
  mainImage{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title
  },
  relatedArtists[]->{
    _id,
    name,
    "slug": slug.current,
    image{asset->{_id, url}, alt, title}
  },
  relatedArtworks[]->{
    _id,
    title,
    "slug": slug.current,
    image{asset->{_id, url}, alt, title}
  },
  seo
}
`

// ============================================
// PAGE QUERIES (Homepage, Dynamic Pages)
// ============================================

/**
 * HOMEPAGE — Full Page Query
 *
 * Fetches homepage document with all page builder sections expanded.
 * Each section type has its own projection with correct field sets.
 *
 * Usage: / (root page)
 * Params: none
 */
export const HOMEPAGE_QUERY = `
*[_type == "homepage"][0] {
  _id,
  title,
  status,
  seo{
    metaTitle,
    metaDescription,
    ogImage{asset->{_id, url}, alt}
  },
  content[enabled == true]{
    _type,
    _key,

    _type == "heroSection" => {
      title,
      subtitle,
      image{
        asset->{_id, url, metadata{lqip, dimensions}},
        alt,
        title
      },
      cta{
        text,
        linkType,
        linkType == "internal" => {
          internalLink->{_id, _type, "slug": slug.current}
        },
        linkType == "external" => {
          externalUrl
        }
      },
      enabled
    },

    _type == "artistSection" => {
      title,
      description,
      layout,
      artistSource,
      showBio,

      artistSource == "manual" => {
        artists[]->{
          _id,
          name,
          "slug": slug.current,
          shortDescription,
          subtitle,
          specialty,
          bio,
          style,
          image{
            asset->{_id, url, metadata{lqip, dimensions}},
            alt,
            title
          }
        }
      },

      artistSource == "featured" => {
        "artists": *[_type == "artist" && featured == true && status == "published" && !(_id in path("drafts.**"))][0...^.limit] {
          _id,
          name,
          "slug": slug.current,
          shortDescription,
          subtitle,
          specialty,
          bio,
          style,
          image{
            asset->{_id, url, metadata{lqip, dimensions}},
            alt,
            title
          }
        }
      },

      artistSource == "all" => {
        "artists": *[_type == "artist" && status == "published" && !(_id in path("drafts.**"))] | order(name asc)[0...^.limit] {
          _id,
          name,
          "slug": slug.current,
          shortDescription,
          subtitle,
          specialty,
          style,
          image{
            asset->{_id, url, metadata{lqip, dimensions}},
            alt,
            title
          }
        }
      }
    },

    _type == "gallerySection" => {
      title,
      description,
      layout,
      artworkSource,

      artworkSource == "manual" => {
        artworks[]->{
          _id,
          title,
          shortDescription,
          year,
          medium,
          dimensions,
          category,
          description,
          image{asset->{_id, url, metadata{lqip, dimensions}}, alt, title},
          images[]{asset->{_id, url, metadata{lqip, dimensions}}, alt, title, _key},
          artist->{_id, name}
        }
      },

      artworkSource == "featured" => {
          "artworks": *[_type == "artwork" && status in ["published", "sold"] && !(_id in path("drafts.**"))] | order(coalesce(order, 999) asc, _createdAt desc)[0...^.limit] {
          _id,
          title,
          shortDescription,
          year,
          medium,
          dimensions,
          category,
          description,
          image{asset->{_id, url, metadata{lqip, dimensions}}, alt, title},
          images[]{asset->{_id, url, metadata{lqip, dimensions}}, alt, title, _key},
          artist->{_id, name}
        }
      },

      artworkSource == "byArtist" => {
        "artworks": *[_type == "artwork" && artist._ref == ^.artist._ref && status in ["published", "sold"] && !(_id in path("drafts.**"))][0...^.limit] {
          _id,
          title,
          shortDescription,
          year,
          medium,
          dimensions,
          category,
          description,
          image{asset->{_id, url, metadata{lqip, dimensions}}, alt, title},
          images[]{asset->{_id, url, metadata{lqip, dimensions}}, alt, title, _key},
          artist->{_id, name}
        }
      }
    },

    _type == "articleSection" => {
      title,
      description,
      layout,
      articleSource,
      showExcerpt,
      showImage,

      articleSource == "manual" => {
        articles[]->{
          _id,
          title,
          "slug": slug.current,
          excerpt,
          category,
          publishedAt,
          mainImage{asset->{_id, url, metadata{lqip, dimensions}}, alt, title}
        }
      },

      articleSource == "featured" => {
        "articles": *[_type == "article" && featured == true && status == "published" && !(_id in path("drafts.**"))] | order(publishedAt desc)[0...^.limit] {
          _id,
          title,
          "slug": slug.current,
          excerpt,
          category,
          publishedAt,
          mainImage{asset->{_id, url, metadata{lqip, dimensions}}, alt, title}
        }
      },

      articleSource == "recent" => {
        "articles": *[_type == "article" && status == "published" && !(_id in path("drafts.**"))] | order(publishedAt desc)[0...^.limit] {
          _id,
          title,
          "slug": slug.current,
          excerpt,
          category,
          publishedAt,
          mainImage{asset->{_id, url, metadata{lqip, dimensions}}, alt, title}
        }
      },

      articleSource == "byCategory" => {
        "articles": *[_type == "article" && category == ^.category && status == "published" && !(_id in path("drafts.**"))] | order(publishedAt desc)[0...^.limit] {
          _id,
          title,
          "slug": slug.current,
          excerpt,
          category,
          publishedAt,
          mainImage{asset->{_id, url, metadata{lqip, dimensions}}, alt, title}
        }
      }
    },

    _type == "textSection" => {
      title,
      content,
      alignment,
      enabled
    },

    _type == "sliderSection" => {
      title,
      autoplay,
      interval,
      enabled,
      slides[]{
        _key,
        image{
          asset->{_id, url, metadata{lqip, dimensions}},
          alt,
          title
        },
        caption,
        link{
          linkType,
          linkType == "internal" => {
            internalLink->{_id, _type, "slug": slug.current}
          },
          linkType == "external" => {
            externalUrl
          }
        }
      }
    },

    _type == "sliderReference" => {
      title,
      enabled,
      slider->{
        _id,
        title,
        settings,
        slides[]{
          _key,
          image{
            asset->{_id, url, metadata{lqip, dimensions}},
            alt,
            title
          },
          caption,
          link{
            linkType,
            linkType == "internal" => {
              internalLink->{_id, _type, "slug": slug.current}
            },
            linkType == "external" => {
              externalUrl
            }
          }
        }
      }
    }
  }
}
`

/**
 * DYNAMIC PAGE — Any page by slug
 *
 * Same structure as homepage but for custom pages.
 *
 * Usage: /[slug] (about, contact, artists, etc.)
 * Params: { slug: string }
 */
export const PAGE_QUERY = `
*[_type == "page" && slug.current == $slug && status == "published" && !(_id in path("drafts.**"))][0] {
  _id,
  title,
  "slug": slug.current,
  shortDescription,
  status,
  featuredImage{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title
  },
  seo{
    metaTitle,
    metaDescription,
    ogImage{asset->{_id, url}, alt}
  },
  content[enabled == true]{
    _type,
    _key,

    _type == "heroSection" => {
      title,
      subtitle,
      image{
        asset->{_id, url, metadata{lqip, dimensions}},
        alt,
        title
      },
      cta{
        text,
        linkType,
        linkType == "internal" => {
          internalLink->{_id, _type, "slug": slug.current}
        },
        linkType == "external" => {
          externalUrl
        }
      },
      enabled
    },

    _type == "artistSection" => {
      title,
      description,
      layout,
      artistSource,
      showBio,

      artistSource == "manual" => {
        artists[]->{
          _id,
          name,
          "slug": slug.current,
          shortDescription,
          subtitle,
          specialty,
          bio,
          style,
          image{
            asset->{_id, url, metadata{lqip, dimensions}},
            alt,
            title
          }
        }
      },

      artistSource == "featured" => {
        "artists": *[_type == "artist" && featured == true && status == "published" && !(_id in path("drafts.**"))][0...^.limit] {
          _id,
          name,
          "slug": slug.current,
          shortDescription,
          subtitle,
          specialty,
          bio,
          style,
          image{
            asset->{_id, url, metadata{lqip, dimensions}},
            alt,
            title
          }
        }
      },

      artistSource == "all" => {
        "artists": *[_type == "artist" && status == "published" && !(_id in path("drafts.**"))] | order(name asc)[0...^.limit] {
          _id,
          name,
          "slug": slug.current,
          shortDescription,
          subtitle,
          specialty,
          style,
          image{
            asset->{_id, url, metadata{lqip, dimensions}},
            alt,
            title
          }
        }
      }
    },

    _type == "gallerySection" => {
      title,
      description,
      layout,
      artworkSource,

      artworkSource == "manual" => {
        artworks[]->{
          _id,
          title,
          shortDescription,
          year,
          medium,
          dimensions,
          category,
          description,
          image{asset->{_id, url, metadata{lqip, dimensions}}, alt, title},
          images[]{asset->{_id, url, metadata{lqip, dimensions}}, alt, title, _key},
          artist->{_id, name}
        }
      },

      artworkSource == "featured" => {
        "artworks": *[_type == "artwork" && featured == true && status in ["published", "sold"] && !(_id in path("drafts.**"))][0...^.limit] {
          _id,
          title,
          shortDescription,
          year,
          medium,
          dimensions,
          category,
          description,
          image{asset->{_id, url, metadata{lqip, dimensions}}, alt, title},
          images[]{asset->{_id, url, metadata{lqip, dimensions}}, alt, title, _key},
          artist->{_id, name}
        }
      },

      artworkSource == "byArtist" => {
        "artworks": *[_type == "artwork" && artist._ref == ^.artist._ref && status in ["published", "sold"] && !(_id in path("drafts.**"))][0...^.limit] {
          _id,
          title,
          shortDescription,
          year,
          medium,
          dimensions,
          category,
          description,
          image{asset->{_id, url, metadata{lqip, dimensions}}, alt, title},
          images[]{asset->{_id, url, metadata{lqip, dimensions}}, alt, title, _key},
          artist->{_id, name}
        }
      }
    },

    _type == "articleSection" => {
      title,
      description,
      layout,
      articleSource,
      showExcerpt,
      showImage,

      articleSource == "manual" => {
        articles[]->{
          _id,
          title,
          "slug": slug.current,
          excerpt,
          category,
          publishedAt,
          mainImage{asset->{_id, url, metadata{lqip, dimensions}}, alt, title}
        }
      },

      articleSource == "featured" => {
        "articles": *[_type == "article" && featured == true && status == "published" && !(_id in path("drafts.**"))] | order(publishedAt desc)[0...^.limit] {
          _id,
          title,
          "slug": slug.current,
          excerpt,
          category,
          publishedAt,
          mainImage{asset->{_id, url, metadata{lqip, dimensions}}, alt, title}
        }
      },

      articleSource == "recent" => {
        "articles": *[_type == "article" && status == "published" && !(_id in path("drafts.**"))] | order(publishedAt desc)[0...^.limit] {
          _id,
          title,
          "slug": slug.current,
          excerpt,
          category,
          publishedAt,
          mainImage{asset->{_id, url, metadata{lqip, dimensions}}, alt, title}
        }
      },

      articleSource == "byCategory" => {
        "articles": *[_type == "article" && category == ^.category && status == "published" && !(_id in path("drafts.**"))] | order(publishedAt desc)[0...^.limit] {
          _id,
          title,
          "slug": slug.current,
          excerpt,
          category,
          publishedAt,
          mainImage{asset->{_id, url, metadata{lqip, dimensions}}, alt, title}
        }
      }
    },

    _type == "textSection" => {
      title,
      content,
      alignment,
      enabled
    },

    _type == "sliderSection" => {
      title,
      autoplay,
      interval,
      enabled,
      slides[]{
        _key,
        image{
          asset->{_id, url, metadata{lqip, dimensions}},
          alt,
          title
        },
        caption,
        link{
          linkType,
          linkType == "internal" => {
            internalLink->{_id, _type, "slug": slug.current}
          },
          linkType == "external" => {
            externalUrl
          }
        }
      }
    },

    _type == "sliderReference" => {
      title,
      enabled,
      slider->{
        _id,
        title,
        settings,
        slides[]{
          _key,
          image{
            asset->{_id, url, metadata{lqip, dimensions}},
            alt,
            title
          },
          caption,
          link{
            linkType,
            linkType == "internal" => {
              internalLink->{_id, _type, "slug": slug.current}
            },
            linkType == "external" => {
              externalUrl
            }
          }
        }
      }
    }
  }
}
`

// ============================================
// SITE SETTINGS QUERY
// ============================================

/**
 * SITE SETTINGS — Global Configuration
 *
 * Singleton document with site-wide settings.
 *
 * Usage: Layout, navigation, footer
 * Params: none
 */
export const SITE_SETTINGS_QUERY = `
*[_type == "siteSettings"][0] {
  _id,
  siteName,
  siteDescription,
  logo{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt
  },
  mainNavigation[]{
    _key,
    label,
    linkType,
    linkType == "homepage" => {
      "href": "/"
    },
    linkType == "page" => {
      pageLink->{_id, "slug": slug.current}
    },
    linkType == "external" => {
      externalUrl
    }
  },
  footer{
    text,
    socialLinks[]{
      _key,
      platform,
      url
    }
  }
}
`

// ============================================
// STATISTICS / ADMIN QUERIES
// ============================================

/**
 * STATS BY ARTIST — Admin Dashboard
 *
 * Artwork counts per artist for inventory management.
 *
 * Usage: Admin dashboards, reports
 * Params: none
 */
export const STATS_BY_ARTIST_QUERY = `
*[_type == "artist"] | order(name asc) {
  _id,
  name,
  status,
  "total": count(*[_type == "artwork" && artist._ref == ^._id]),
  "published": count(*[_type == "artwork" && artist._ref == ^._id && status == "published" && !(_id in path("drafts.**"))]),
  "sold": count(*[_type == "artwork" && artist._ref == ^._id && status == "sold" && !(_id in path("drafts.**"))]),
  "draft": count(*[_type == "artwork" && artist._ref == ^._id && status == "draft"])
}
`

/**
 * MIGRATION: Find artists missing images or alt text
 */
export const ARTISTS_MISSING_IMAGES_QUERY = `
*[_type == "artist" && (!defined(image.asset._ref) || !defined(image.alt))]{
  _id,
  name,
  "hasImage": defined(image.asset._ref),
  "hasAlt": defined(image.alt),
  "hasTitle": defined(image.title)
}
`

/**
 * MIGRATION: Find artworks missing images or alt text
 */
export const ARTWORKS_MISSING_IMAGES_QUERY = `
*[_type == "artwork" && (!defined(image.asset._ref) || !defined(image.alt))]{
  _id,
  title,
  "hasImage": defined(image.asset._ref),
  "hasAlt": defined(image.alt),
  "hasTitle": defined(image.title),
  artist->{name}
}
`

// ============================================
// TYPESCRIPT TYPES
// ============================================

/** Standard image type — used across all schemas */
export type SanityImage = {
  asset: {
    _id: string
    url: string
    metadata?: {
      lqip?: string
      dimensions?: {
        width: number
        height: number
      }
    }
  }
  alt: string
  title?: string | null
}

/** Artist card for list views */
export type ArtistCard = {
  _id: string
  name: string
  slug: string
  shortDescription?: string | null
  subtitle?: string | null
  specialty?: string | null
  style?: string | null
  featured?: boolean
  image: SanityImage
  artworkCount?: number
}

/** Artist detail page */
export type ArtistDetail = ArtistCard & {
  _type: 'artist'
  bio?: string | null
  status: 'draft' | 'published' | 'hidden'
  gallery?: Array<SanityImage & { _key: string }> | null
}

/** Artist with embedded artworks */
export type ArtistWithArtworks = ArtistDetail & {
  artworks: ArtworkCard[]
}

/** Artwork card/grid item */
export type ArtworkCard = {
  _id: string
  title: string
  shortDescription?: string | null
  year?: number | null
  medium?: string | null
  dimensions?: string | null
  category?: string | null
  description?: string | null
  order?: number | null
  status?: 'draft' | 'published' | 'sold' | 'hidden'
  price?: number | null
  image: SanityImage
  images?: Array<SanityImage & { _key: string }> | null
  artist?: {
    _id: string
    name: string
    slug?: string
  }
}

/** Artwork detail page */
export type ArtworkDetail = ArtworkCard & {
  _type: 'artwork'
  slug: string
  featured?: boolean
  artist: {
    _id: string
    name: string
    slug: string
    bio?: string | null
    image?: SanityImage
  }
}

/** Article card for list views */
export type ArticleCard = {
  _id: string
  title: string
  slug: string
  excerpt?: string | null
  category?: string | null
  publishedAt: string
  featured?: boolean
  mainImage?: SanityImage | null
}

/** Article detail page */
export type ArticleDetail = ArticleCard & {
  _type: 'article'
  status: 'draft' | 'published' | 'hidden'
  content: any[] // Portable text blocks
  relatedArtists?: Array<{
    _id: string
    name: string
    slug: string
    image?: SanityImage
  }> | null
  relatedArtworks?: Array<{
    _id: string
    title: string
    slug: string
    image?: SanityImage
  }> | null
  seo?: {
    metaTitle?: string
    metaDescription?: string
  } | null
}

// ============================================
// VALIDATION HELPERS
// ============================================

/** Check if an image field has a valid asset URL */
export function hasValidImage(image: SanityImage | null | undefined): boolean {
  return !!(
    image?.asset?.url &&
    typeof image.asset.url === 'string' &&
    image.asset.url.trim().length > 0
  )
}

/** Get image URL or null */
export function getImageUrl(image: SanityImage | null | undefined): string | null {
  return hasValidImage(image) ? image!.asset.url : null
}

/** Get alt text with fallback to descriptive text */
export function getAltText(image: SanityImage | null | undefined, fallbackName: string): string {
  return image?.alt || `Image of ${fallbackName}`
}
