import { Link } from "@/i18n/navigation"
import type { LegalDocument, LegalDocSlug } from "@/lib/legal/types"
import { LEGAL_SLUGS, getLegalDocument } from "@/lib/legal/documents"

const NAV_LABELS: Record<
  LegalDocSlug,
  { en: string; fr: string }
> = {
  terms: { en: "Terms", fr: "Conditions" },
  privacy: { en: "Privacy", fr: "Confidentialité" },
  merchant: { en: "Merchant terms", fr: "Conditions marchand" },
  cookies: { en: "Cookies", fr: "Cookies" },
}

export function LegalDocumentView({
  doc,
  locale,
}: {
  doc: LegalDocument
  locale: string
}) {
  const isFr = locale.startsWith("fr")

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-sm text-muted-foreground">
        {isFr ? "Dernière mise à jour" : "Last updated"}: {doc.lastUpdated}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{doc.title}</h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        {doc.intro}
      </p>
      <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        {doc.notLegalAdvice}
      </p>

      <nav className="mt-8 flex flex-wrap gap-3 border-b border-border pb-4 text-sm">
        {LEGAL_SLUGS.map((slug) => {
          const label = isFr ? NAV_LABELS[slug].fr : NAV_LABELS[slug].en
          const active = slug === doc.slug
          return (
            <Link
              key={slug}
              href={`/legal/${slug}`}
              className={
                active
                  ? "font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }
            >
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-10 space-y-10">
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-semibold tracking-tight">
              {section.heading}
            </h2>
            {section.paragraphs.map((p) => (
              <p
                key={p.slice(0, 48)}
                className="mt-3 text-base leading-relaxed text-foreground/90"
              >
                {p}
              </p>
            ))}
            {section.bullets?.length ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-foreground/90">
                {section.bullets.map((b) => (
                  <li key={b.slice(0, 48)}>{b}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>
    </article>
  )
}

export function LegalDocPage({
  slug,
  locale,
}: {
  slug: LegalDocSlug
  locale: string
}) {
  const doc = getLegalDocument(slug, locale)
  return <LegalDocumentView doc={doc} locale={locale} />
}
