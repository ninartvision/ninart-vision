import type {StructureResolver} from 'sanity/structure'
import {CogIcon, HomeIcon, ImageIcon, UsersIcon} from '@sanity/icons'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      // Site Settings
      S.listItem()
        .title('Site Settings')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),

      // Homepage
      S.listItem()
        .title('Homepage')
        .icon(HomeIcon)
        .child(S.document().schemaType('homepage').documentId('homepage')),

      S.divider(),

      // Artists with custom view
      S.listItem()
        .title('Artists')
        .icon(UsersIcon)
        .child(S.documentTypeList('artist').title('Artists')),

      // Artworks
      S.listItem()
        .title('Artworks')
        .icon(ImageIcon)
        .child(S.documentTypeList('artwork').title('Artworks')),

      S.divider(),

      // All other document types (filtered)
      ...S.documentTypeListItems().filter(
        (item) =>
          !['siteSettings', 'homepage', 'artist', 'artwork'].includes(
            item.getId() as string
          )
      ),
    ])
