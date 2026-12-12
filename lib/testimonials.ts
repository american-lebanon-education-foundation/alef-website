// Testimonials shown on /testimonials.
//
// Only add an entry after the person has given written permission and ALEF leadership has
// approved the exact quote. Never edit a quote. Leave the list empty until real, approved
// testimonials exist; the page then shows a short invitation to get in touch instead.

export type Testimonial = {
    quote: string;
    name: string;
    role?: string;
};

export const TESTIMONIALS: Testimonial[] = [];

// DRAFT FOR ZIAD'S APPROVAL. English wording for the page. Arabic, Spanish, and French pages
// use this English text until approved translations exist (native review needed).
export const TESTIMONIALS_COPY = {
    title: "Testimonials",
    description: "Voices from the ALEF community on education, civic engagement, and a sovereign Lebanon.",
    inviteTitle: "Share Your Experience",
    inviteBody: "Have you attended an ALEF event, read our research, or worked with our team? We would be glad to hear from you.",
    inviteButton: "Contact ALEF",
};
