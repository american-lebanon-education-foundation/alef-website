// Set this to false to show Events and Testimonials in the menus, sitemap, and search results again.
export const HIDE_EVENTS_AND_TESTIMONIALS = false;

const HIDDEN_MENU_HREFS = new Set(["/events", "/testimonials"]);

export function isNavItemHidden(href: string): boolean {
    return HIDE_EVENTS_AND_TESTIMONIALS && HIDDEN_MENU_HREFS.has(href);
}

/** Sitemap paths for Events and Testimonials, including event detail pages. */
export function isHiddenFromSearch(path: string): boolean {
    if (!HIDE_EVENTS_AND_TESTIMONIALS) return false;
    return path === "/testimonials" || path === "/events" || path.startsWith("/events/");
}
