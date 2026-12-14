export function isStateConfirmPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const withoutQuery = pathname.split("?")[0] ?? "";
  const path = withoutQuery.split("#")[0] ?? "";
  const normalized = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return normalized === "/confirm-state" || normalized.endsWith("/confirm-state") || normalized.includes("/confirm-state/");
}

// English only. French, Arabic, and Spanish need a native translation before this page can be served there.
export function enterConfirmStatePage(input: {
  enabled: boolean;
  locale: string;
  notFound: () => never;
}): void {
  if (!input.enabled || input.locale !== "en") {
    input.notFound();
  }
}
