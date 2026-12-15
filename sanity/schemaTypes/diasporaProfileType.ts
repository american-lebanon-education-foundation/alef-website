import { UsersIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

type LocalizedValue = { en?: string } | undefined

function englishText(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const english = (value as LocalizedValue)?.en
  return typeof english === 'string' ? english.trim() : ''
}

export const diasporaProfileType = defineType({
  name: 'diasporaProfile',
  title: 'Diaspora Profile',
  type: 'document',
  icon: UsersIcon,
  description:
    'A diaspora profile for the website. Do not enter a real name until the approved list is shared. Leave Website published off until then.',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'localizedString',
      description: 'The name shown on the profile. English is required.',
      validation: (rule) =>
        rule.custom((value) => {
          if (!englishText(value)) return 'English name is required.'
          return true
        }),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name.en',
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'photo',
      title: 'Photo',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'localizedString',
          description: 'Short description of the photo for screen readers. Do not describe a real person until the profile is approved.',
        }),
      ],
    }),
    defineField({
      name: 'role',
      title: 'Role or title',
      type: 'localizedString',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'localizedString',
    }),
    defineField({
      name: 'shortBio',
      title: 'Short bio',
      type: 'localizedText',
      description: 'Shown on the profile card and in the weekly spotlight.',
      validation: (rule) =>
        rule.custom((value, context) => {
          const published = Boolean((context?.document as { published?: boolean } | undefined)?.published)
          if (published && !englishText(value)) {
            return 'Add an English short bio before publishing this profile on the website.'
          }
          return true
        }),
    }),
    defineField({
      name: 'bio',
      title: 'Longer bio',
      type: 'localizedBlockContent',
      description: 'Full biography shown on the profile page.',
    }),
    defineField({
      name: 'links',
      title: 'Links',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'link',
          title: 'Link',
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'localizedString',
              validation: (rule) =>
                rule.custom((value) => {
                  if (!englishText(value)) return 'English label is required.'
                  return true
                }),
            }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
              validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] }),
            }),
          ],
          preview: {
            select: {
              title: 'label.en',
              subtitle: 'url',
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'isSpotlight',
      title: 'Weekly spotlight',
      type: 'boolean',
      description:
        'Turn on to include this profile in the weekly spotlight. The site shows the published spotlight whose week is the latest date on or before today (America/New_York). Turn this off on the previous profile when a new week starts, or set a later spotlight week on the new one.',
      initialValue: false,
    }),
    defineField({
      name: 'spotlightWeek',
      title: 'Spotlight week',
      type: 'date',
      description: 'The week this profile is the spotlight. A future date stays hidden until that day.',
      hidden: ({ parent }) => !parent?.isSpotlight,
    }),
    defineField({
      name: 'published',
      title: 'Website published',
      type: 'boolean',
      description:
        'Turn this on to show the profile on the website. Publishing the document in Studio is not enough. Leave this off until the profile is approved.',
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: 'name.en',
      subtitle: 'role.en',
      media: 'photo',
    },
    prepare(selection) {
      const { title, subtitle, media } = selection
      return {
        title: title || 'Untitled profile',
        subtitle,
        media,
      }
    },
  },
})
