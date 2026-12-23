import { PRIVACY_POLICY, TERMS_OF_USE, type LegalDocument } from "./legalContent";
import { PRIVACY_POLICY_AR, PRIVACY_POLICY_ES, PRIVACY_POLICY_FR } from "./privacyTranslations";
import { TERMS_OF_USE_AR, TERMS_OF_USE_ES, TERMS_OF_USE_FR } from "./termsTranslations";

// English, and any locale without a translation (including Portuguese), uses the approved English text.
const PRIVACY_BY_LOCALE: Record<string, LegalDocument> = {
    ar: PRIVACY_POLICY_AR,
    es: PRIVACY_POLICY_ES,
    fr: PRIVACY_POLICY_FR,
};

const TERMS_BY_LOCALE: Record<string, LegalDocument> = {
    ar: TERMS_OF_USE_AR,
    es: TERMS_OF_USE_ES,
    fr: TERMS_OF_USE_FR,
};

export function privacyPolicyForLocale(locale: string): LegalDocument {
    return PRIVACY_BY_LOCALE[locale] ?? PRIVACY_POLICY;
}

export function termsOfUseForLocale(locale: string): LegalDocument {
    return TERMS_BY_LOCALE[locale] ?? TERMS_OF_USE;
}
