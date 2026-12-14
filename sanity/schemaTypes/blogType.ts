import { DocumentTextIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

export const blogType = defineType({
  name: 'blog',
  title: 'Blog',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'localizedString',
      group: 'content',
    }),
    defineField({
      name: 'language',
      type: 'string',
      group: 'content',
      hidden: true, // Legacy field, hiding it
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      options: {
        source: 'title.en', // Update source
      },
    }),
    defineField({
      name: 'author',
      type: 'reference',
      group: 'content',
      to: { type: 'author' },
    }),
    defineField({
      name: 'mainImage',
      title: 'Main Image',
      type: 'image',
      group: 'content',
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
      group: 'content',
    }),
    defineField({
      name: 'isPinned',
      title: 'Pin to Top',
      type: 'boolean',
      group: 'content',
      description: 'Turn on to pin this blog post at the top of the Blogs & Articles page.',
      initialValue: false,
    }),
    defineField({
      name: 'pinnedBadge',
      title: 'Pinned Badge Label',
      type: 'string',
      group: 'content',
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
      group: 'content',
      description: 'This ends up on the card in the blog list.',
    }),
    defineField({
      name: 'body',
      type: 'localizedBlockContent',
      group: 'content',
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'localizedString',
      description: 'Optional search title for each language. Leave a language empty to keep that language\'s article title. Keep English at 53 characters or fewer. The site appends " | ALEF".',
      group: 'seo',
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO Description',
      type: 'localizedText',
      description: 'Optional meta description for each language, 140 to 155 characters. Leave a language empty to keep that language\'s excerpt.',
      group: 'seo',
    }),
    defineField({
      name: 'keywords',
      title: 'SEO Keywords',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { layout: 'tags' },
      group: 'seo',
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