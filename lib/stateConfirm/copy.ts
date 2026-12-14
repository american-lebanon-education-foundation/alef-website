// English only. Other locales need a native translation before they can be served.

export const PAGE_VERSION = "1";

export const COPY = {
  title: "Tell us where you are",
  label: "Your state of residence",
  helper: "Choose one. Your answer helps us send updates that fit where you live.",
  placeholder: "Choose one",
  button: "Confirm my state",
  thanks: "Thank you. We have noted your answer.",
  privacy: "Privacy policy",
  tokenRejected: "This link is missing or has already been used. Nothing was saved.",
  unavailable: "We could not save your answer. Nothing was saved.",
  rateLimited: "Please wait a moment and try again. Nothing was saved.",
  invalidValue: "Choose a state from the list. Nothing was saved.",
  insecure: "This page only works on a secure connection. Nothing was saved.",
} as const;
