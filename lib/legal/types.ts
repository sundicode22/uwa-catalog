export type LegalDocSlug = "terms" | "privacy" | "merchant" | "cookies"

export type LegalSection = {
  heading: string
  paragraphs: string[]
  bullets?: string[]
}

export type LegalDocument = {
  slug: LegalDocSlug
  title: string
  lastUpdated: string
  intro: string
  notLegalAdvice: string
  sections: LegalSection[]
}
