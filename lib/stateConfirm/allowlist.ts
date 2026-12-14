export type StateOption = {
  code: string;
  label: string;
};

// 50 states and the District of Columbia. Outside the U.S. is appended after the sort.
// A U.S. territory code is intentionally absent until that choice is made.
const DOMESTIC: Array<[string, string]> = [
  ["AL", "Alabama"],
  ["AK", "Alaska"],
  ["AZ", "Arizona"],
  ["AR", "Arkansas"],
  ["CA", "California"],
  ["CO", "Colorado"],
  ["CT", "Connecticut"],
  ["DE", "Delaware"],
  ["DC", "District of Columbia"],
  ["FL", "Florida"],
  ["GA", "Georgia"],
  ["HI", "Hawaii"],
  ["ID", "Idaho"],
  ["IL", "Illinois"],
  ["IN", "Indiana"],
  ["IA", "Iowa"],
  ["KS", "Kansas"],
  ["KY", "Kentucky"],
  ["LA", "Louisiana"],
  ["ME", "Maine"],
  ["MD", "Maryland"],
  ["MA", "Massachusetts"],
  ["MI", "Michigan"],
  ["MN", "Minnesota"],
  ["MS", "Mississippi"],
  ["MO", "Missouri"],
  ["MT", "Montana"],
  ["NE", "Nebraska"],
  ["NV", "Nevada"],
  ["NH", "New Hampshire"],
  ["NJ", "New Jersey"],
  ["NM", "New Mexico"],
  ["NY", "New York"],
  ["NC", "North Carolina"],
  ["ND", "North Dakota"],
  ["OH", "Ohio"],
  ["OK", "Oklahoma"],
  ["OR", "Oregon"],
  ["PA", "Pennsylvania"],
  ["RI", "Rhode Island"],
  ["SC", "South Carolina"],
  ["SD", "South Dakota"],
  ["TN", "Tennessee"],
  ["TX", "Texas"],
  ["UT", "Utah"],
  ["VT", "Vermont"],
  ["VA", "Virginia"],
  ["WA", "Washington"],
  ["WV", "West Virginia"],
  ["WI", "Wisconsin"],
  ["WY", "Wyoming"],
];

const domesticOptions: StateOption[] = DOMESTIC.map(([code, label]) => ({ code, label })).sort((a, b) =>
  a.label.localeCompare(b.label, "en")
);

export const OUTSIDE_US_CODE = "OUTSIDE_US";

export const STATE_OPTIONS: StateOption[] = [
  ...domesticOptions,
  { code: OUTSIDE_US_CODE, label: "Outside the U.S." },
];

const ALLOWED_CODES = new Set(STATE_OPTIONS.map((option) => option.code));

export function isAllowedStateCode(value: unknown): value is string {
  return typeof value === "string" && ALLOWED_CODES.has(value);
}
