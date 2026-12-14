// Set this to false to show Events and Testimonials in the header, mobile menu, and footer again.
export const HIDE_EVENTS_AND_TESTIMONIALS = true;

const HIDDEN_MENU_HREFS = new Set(["/events", "/testimonials"]);

export function isNavItemHidden(href: string): boolean {
    return HIDE_EVENTS_AND_TESTIMONIALS && HIDDEN_MENU_HREFS.has(href);
}
