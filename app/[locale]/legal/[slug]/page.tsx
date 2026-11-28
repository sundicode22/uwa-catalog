import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { LegalDocPage } from "@/components/legal/legal-document-view"
import { getLegalDocument, isLegalSlug, LEGAL_SLUGS } from "@/lib/legal/documents"
import { buildSiteMetadata } from "@/lib/seo/site-metadata"
import { getSiteName } from "@/lib/seo/site"
import { LandingFooter } from "@/components/landing/landing-footer"
import { LandingHeader } from "@/components/landing/landing-header"
import { auth } from "@/auth"
import { routing } from "@/i18n/routing"

type Props = {
  params: Promise<{ locale: string; slug: string }>
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    LEGAL_SLUGS.map((slug) => ({ locale, slug }))
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLegalSlug(slug)) return {}
  const doc = getLegalDocument(slug, locale)
  const siteName = getSiteName()
  return buildSiteMetadata({
    siteName,
    title: `${doc.title} | ${siteName}`,
    description: doc.intro.slice(0, 160),
    locale,
    path: `/legal/${slug}`,
  })
}

export default async function LegalSlugPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  if (!isLegalSlug(slug)) notFound()

  const session = await auth()
  const isLoggedIn = !!session?.user

  return (
    <div className="min-h-svh bg-background">
      <LandingHeader
        isLoggedIn={isLoggedIn}
        user={
          isLoggedIn
            ? {
                name: session?.user?.name,
                email: session?.user?.email,
                image: session?.user?.image,
              }
            : null
        }
      />
      <main>
        <LegalDocPage slug={slug} locale={locale} />
      </main>
      <LandingFooter />
    </div>
  )
}
