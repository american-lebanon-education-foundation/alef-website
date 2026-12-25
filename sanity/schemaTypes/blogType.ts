import { DocumentTextIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

export const blogType = defineType({
  name: 'blog',
  title: 'Blog',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'localizedString',
    }),
    defineField({
      name: 'language',
      type: 'string',
      hidden: true, // Legacy field, hiding it
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {
        source: 'title.en', // Update source
      },
    }),
    defineField({
      name: 'author',
      type: 'reference',
      to: { type: 'author' },
    }),
    defineField({
      name: 'authorName',
      title: 'Author name',
      type: 'string',
      description: 'Shown when this post does not reference an author document.',
    }),
    defineField({
      name: 'mainImage',
      title: 'Main Image',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          description: 'Short description of the image for screen readers and search engines.',
        }),
      ],
    }),
    defineField({
      name: 'publishedAt',
      type: 'date',
    }),
    defineField({
      name: 'isPinned',
      title: 'Pin to Top',
      type: 'boolean',
      description: 'Turn on to pin this blog post at the top of the Blogs & Articles page.',
      initialValue: false,
    }),
    defineField({
      name: 'pinnedBadge',
      title: 'Pinned Badge Label',
      type: 'string',
      description: 'Optional badge text shown on pinned blogs (defaults to PINNED).',
      options: {
        list: [
          { title: 'PINNED', value: 'PINNED' },
          { title: 'FEATURED', value: 'FEATURED' },
          { title: 'HOT', value: 'HOT' },
        ],
      },
      hidden: ({ parent }) => !parent?.isPinned,
      initialValue: 'PINNED',
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt (Short Summary)',
      type: 'localizedText',
      description: 'This ends up on the card in the blog list.',
    }),
    defineField({
      name: 'body',
      type: 'localizedBlockContent',
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'localizedString',
      description: 'Shown in search results and social cards. Keep English at 53 characters or fewer; the site appends " | ALEF".',
      hidden: true,
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO Description',
      type: 'localizedText',
      description: 'Meta description, 140 to 155 characters.',
      hidden: true,
    }),
    defineField({
      name: 'keywords',
      title: 'SEO Keywords',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      hidden: true,
    }),
  ],
  preview: {
    select: {
      title: 'title.en',
      media: 'mainImage',
    },
    prepare(selection) {
      const { title, media } = selection
      return {
        title: title || 'Untitled Blog',
        media: media,
      }
    }
  },
})