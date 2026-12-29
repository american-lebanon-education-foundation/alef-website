import { defineArrayMember, defineField, defineType } from 'sanity'

export const podcastType = defineType({
    name: 'podcast',
    title: 'Podcast',
    type: 'document',
    fields: [
        defineField({
            name: 'title',
            title: 'Title',
            type: 'localizedString',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: {
                source: 'title.en',
                maxLength: 96,
            },
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'videoUrl',
            title: 'Video Link',
            type: 'url',
            description: 'Link to the podcast video/episode (e.g. YouTube, Spotify, etc.)',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'publishedAt',
            title: 'Published at',
            type: 'date',
            initialValue: () => new Date().toISOString(),
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'thumbnail',
            title: 'Cover thumbnail',
            type: 'image',
            description: 'Optional custom cover art for partner or external audio podcasts. Square 1:1 covers are shown in full.',
            options: {
                hotspot: true,
            },
            fields: [
                defineField({
                    name: 'alt',
                    title: 'Alternative text',
                    type: 'string',
                    description: 'Optional alt text for the cover image.',
                }),
            ],
        }),
        defineField({
            name: 'description',
            title: 'Description',
            type: 'localizedText',
            description: 'Optional localized description shown on partner podcast cards.',
        }),
        defineField({
            name: 'credit',
            title: 'Credit',
            type: 'string',
            description: 'Optional publisher or producer credit line, for example Noria Research.',
        }),
        defineField({
            name: 'embedUrl',
            title: 'Embed URL',
            type: 'url',
            description: 'Optional verified embed player URL, for example a Spotify embed. The player loads only after a click.',
        }),
        defineField({
            name: 'publisherUrl',
            title: 'Publisher URL',
            type: 'url',
            description: 'Optional publisher website URL, for example Noria Research.',
        }),
        defineField({
            name: 'publisherName',
            title: 'Publisher name',
            type: 'string',
            description: 'Optional label for the publisher URL. Defaults to the credit line if omitted.',
        }),
        defineField({
            name: 'episodes',
            title: 'Featured episodes',
            type: 'array',
            description: 'Optional links to specific permitted episodes.',
            of: [
                defineArrayMember({
                    type: 'object',
                    name: 'episode',
                    title: 'Episode',
                    fields: [
                        defineField({
                            name: 'title',
                            title: 'Title',
                            type: 'string',
                            validation: (rule) => rule.required(),
                        }),
                        defineField({
                            name: 'url',
                            title: 'URL',
                            type: 'url',
                            validation: (rule) => rule.required(),
                        }),
                    ],
                    preview: {
                        select: {
                            title: 'title',
                            subtitle: 'url',
                        },
                    },
                }),
            ],
        }),
    ],
    preview: {
        select: {
            title: 'title.en',
            media: 'thumbnail',
        },
        prepare(selection) {
            const { title, media } = selection
            return {
                title: title || 'Untitled Podcast',
                media,
            }
        }
    },
})
