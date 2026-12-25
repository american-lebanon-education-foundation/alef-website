import { defineType, defineField } from 'sanity'

const languages = [
    { id: 'en', title: 'English', isDefault: true },
    { id: 'ar', title: 'Arabic' },
    { id: 'fr', title: 'French' },
    { id: 'es', title: 'Spanish' },
    { id: 'pt', title: 'Portuguese' },
]

export const localizedText = defineType({
    name: 'localizedText',
    title: 'Localized Text',
    type: 'object',
    fields: languages.map((lang) =>
        defineField({
            name: lang.id,
            title: lang.title,
            type: 'text',
            rows: 3,
        })
    ),
})
