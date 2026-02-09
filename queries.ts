/**
 * ========================================
 * CANONICAL GROQ QUERIES
 * Single source of truth for ALL frontend data fetching
 * Last updated: 2026-02-08
 * ========================================
 */

// ============================================
// ARTIST QUERIES
// ============================================

export const ALL_ARTISTS_QUERY = `
*[_type == "artist" && status == "published" && !(_id in path("drafts.**"))]
| order(name asc) {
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
  "artworkCount": count(*[_type == "artwork" && artist._ref == ^._id && status in ["published","sold"] && !(_id in path("drafts.**"))])
}
`

export const FEATURED_ARTISTS_QUERY = `
*[_type == "artist" && featured == true && status == "published" && !(_id in path("drafts.**"))]
| order(name asc)[0...6] {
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

export const ARTIST_WITH_ARTWORKS_QUERY = `
*[_type == "artist" && slug.current == $slug && status == "published" && !(_id in path("drafts.**"))][0]{
  _id,
  name,
  "slug": slug.current,
  bio,
  image{
    asset->{_id, url, metadata{lqip, dimensions}},
    alt,
    title
  },
  "artworks": *[
    _type == "artwork" &&
    artist._ref == ^._id &&
    status in ["published","sold"] &&
    !(_id in path("drafts.**"))
  ]
  | order(featured desc, coalesce(order, 999) asc, year desc, _createdAt desc) {
    _id,
    title,
    shortDescription,
    year,
    medium,
    dimensions,
    category,
    description,
    order,
    featured,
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

export const GALLERY_FEATURED_QUERY = `
*[_type == "artwork" && status in ["published","sold"] && !(_id in path("drafts.**"))]
| order(featured desc, coalesce(order, 999) asc, _createdAt desc)[0...$limit] {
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
  featured,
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

export const GALLERY_BY_ARTIST_QUERY = `
*[_type == "artwork" && artist._ref == $artistId && status in ["published","sold"] && !(_id in path("drafts.**"))]
| order(featured desc, coalesce(order, 999) asc, year desc)[0...$limit] {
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
  featured,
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

export const ARTWORK_DETAIL_QUERY = `
*[_type == "artwork" && slug.current == $slug && status in ["published","sold"] && !(_id in path("drafts.**"))][0]{
  _id,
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
  artist->{
    _id,
    name,
    "slug": slug.current
  }
}
`

// ============================================
// HOMEPAGE QUERY (GALLERY FIXED)
// ============================================

export const HOMEPAGE_QUERY = `
*[_type == "homepage"][0]{
  _id,
  title,
  content[]{
    _type,
    _key,

    _type == "gallerySection" => {
      title,
      artworkSource,

      artworkSource == "featured" => {
        "artworks": *[
          _type == "artwork" &&
          status in ["published","sold"] &&
          !(_id in path("drafts.**"))
        ]
        | order(featured desc, coalesce(order, 999) asc, _createdAt desc)[0...^.limit]{
          _id,
          title,
          shortDescription,
          year,
          image{
            asset->{_id, url, metadata{lqip, dimensions}},
            alt,
            title
          },
          artist->{name}
        }
      }
    }
  }
}
`
