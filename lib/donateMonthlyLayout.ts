// Shows the staged monthly layout when MONTHLY_DEFAULT_ENABLED is the exact string true.
// A frequency=monthly query previews it on any build that is not production.
// Production ignores that query unless the flag is true, so the live page stays as it is.

export function shouldShowMonthlyDefaultLayout(input: {
    flag: string | undefined;
    frequency: string | null | undefined;
    vercelEnv: string | undefined;
}): boolean {
    if (input.flag === "true") return true;
    if (input.vercelEnv === "production") return false;
    return input.frequency === "monthly";
}
