// Set this to false to show Events in the menus, sitemap, and search results.
export const HIDE_EVENTS = false;

// Set this to false to show Testimonials in the menus, sitemap, and search results.
export const HIDE_TESTIMONIALS = true;

export function isNavItemHidden(href: string): boolean {
    if (href === "/events") return HIDE_EVENTS;
    if (href === "/testimonials") return HIDE_TESTIMONIALS;
    return false;
}

/** Sitemap paths for Events and Testimonials, including event detail pages. */
export function isHiddenFromSearch(path: string): boolean {
    if (path === "/testimonials") return HIDE_TESTIMONIALS;
    if (path === "/events" || path.startsWith("/events/")) return HIDE_EVENTS;
    return false;
}
