import { getSiteName } from "@/lib/seo/site"
import type { LegalDocSlug, LegalDocument } from "./types"

const LAST_UPDATED = "28 November 2026"

function supportEmail() {
  return (
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() ||
    `support@${getSiteName().toLowerCase().replace(/[^a-z0-9]/g, "") || "sundiii"}.com`
  )
}

function docsEn(siteName: string, email: string): Record<LegalDocSlug, LegalDocument> {
  return {
    terms: {
      slug: "terms",
      title: "Terms of Service",
      lastUpdated: LAST_UPDATED,
      intro: `These Terms of Service (“Terms”) govern your access to and use of ${siteName} (the “Platform”), a software service that helps merchants publish product catalogs, take orders, and manage fulfillment tools. By creating an account or using the Platform, you agree to these Terms.`,
      notLegalAdvice:
        "These documents are operational templates for the Platform. They are not a substitute for advice from a qualified lawyer in your jurisdiction. Have counsel review them before relying on them in a dispute.",
      sections: [
        {
          heading: "1. Who we are",
          paragraphs: [
            `${siteName} provides software tools. We are an intermediary technology provider. We are not the seller of goods listed by merchants, and we are not a courier, logistics company, or payment bank.`,
          ],
        },
        {
          heading: "2. Accounts",
          paragraphs: [
            "You must provide accurate registration information and keep your credentials confidential. You are responsible for activity under your account. We may suspend or terminate accounts that violate these Terms or applicable law.",
          ],
        },
        {
          heading: "3. The Platform’s role",
          paragraphs: [
            "Merchants use the Platform to display catalogs, receive orders (including via WhatsApp or checkout), manage delivery zones and partners, and process payments through third-party providers. Contracts for sale of goods are between the merchant and the buyer.",
          ],
          bullets: [
            "We do not control product quality, inventory accuracy, pricing, taxes, or merchant customer service.",
            "We do not perform deliveries. Merchants may use their own drivers or external carriers (for example DHL). Carrier performance is between the merchant and that carrier.",
            "Payment processing (including Mobile Money) is handled by third-party processors under their own terms.",
          ],
        },
        {
          heading: "4. Acceptable use",
          paragraphs: ["You must not use the Platform to:"],
          bullets: [
            "Sell illegal goods or services, or content that infringes others’ rights",
            "Harass, defraud, or mislead buyers or other users",
            "Attempt unauthorized access, scrape in an abusive way, or disrupt the service",
            "Post fake or manipulative reviews",
          ],
        },
        {
          heading: "5. Reviews",
          paragraphs: [
            "Buyers may leave product reviews after a fulfilled order. Reviewers warrant that their feedback is honest and based on a real purchase. Merchants may flag abusive content. We may hide or remove reviews that are illegal, defamatory, spam, or otherwise violate these Terms.",
          ],
        },
        {
          heading: "6. Fees and subscriptions",
          paragraphs: [
            "Paid plans, platform fees on storefront payments, and payouts are described in the dashboard and billing materials. Fees may change with notice. Failed or disputed payments may limit storefront features.",
          ],
        },
        {
          heading: "7. Intellectual property",
          paragraphs: [
            `The Platform software, branding, and documentation belong to ${siteName} or its licensors. Merchants retain rights to their product content and store branding, and grant us a license to host and display that content to operate the service.`,
          ],
        },
        {
          heading: "8. Disclaimers",
          paragraphs: [
            'THE PLATFORM IS PROVIDED “AS IS” AND “AS AVAILABLE”. TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE DISCLAIM WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT UNINTERRUPTED OR ERROR-FREE OPERATION.',
          ],
        },
        {
          heading: "9. Limitation of liability",
          paragraphs: [
            "To the maximum extent permitted by law, we are not liable for indirect, incidental, special, consequential, or punitive damages, or for lost profits, lost data, or business interruption. Our aggregate liability arising from the Platform in any twelve-month period is limited to the fees you paid us for the Platform in that period (or zero if you used a free tier).",
            "We are not liable for merchant products, buyer–merchant disputes, courier delays or losses, or payment-processor outages.",
          ],
        },
        {
          heading: "10. Indemnity",
          paragraphs: [
            "You agree to indemnify and hold us harmless from claims arising out of your content, your products, your fulfillment choices (including external carriers), your misuse of the Platform, or your violation of these Terms or law.",
          ],
        },
        {
          heading: "11. Governing law and disputes",
          paragraphs: [
            "These Terms are governed by the laws of the Republic of Cameroon. Parties will first attempt good-faith negotiation. Failing that, disputes may be brought before the competent courts of Cameroon, without prejudice to mandatory consumer protections that may apply.",
          ],
        },
        {
          heading: "12. Changes and contact",
          paragraphs: [
            `We may update these Terms by posting a new version with an updated date. Continued use after changes constitutes acceptance. Contact: ${email}.`,
          ],
        },
      ],
    },
    privacy: {
      slug: "privacy",
      title: "Privacy Policy",
      lastUpdated: LAST_UPDATED,
      intro: `This Privacy Policy explains how ${siteName} collects, uses, and shares personal data when you use the Platform.`,
      notLegalAdvice:
        "This policy is a template for transparency. It is not legal advice. Requirements may vary by country; consult counsel for your situation.",
      sections: [
        {
          heading: "1. Data we collect",
          paragraphs: ["Depending on how you use the Platform, we may process:"],
          bullets: [
            "Account data: name, email, password hash, profile details",
            "Store and catalog data: products, images, prices, delivery zones and map pins",
            "Order data: customer name, phone, fulfillment details, payment references",
            "Delivery partner data: driver or carrier names, phones, tracking numbers you enter",
            "Reviews: rating, text, and reviewer name associated with an order",
            "Technical data: IP address, device/browser type, approximate logs for security and reliability",
            "Billing and wallet data needed for subscriptions and payouts",
          ],
        },
        {
          heading: "2. How we use data",
          paragraphs: ["We use personal data to:"],
          bullets: [
            "Provide, secure, and improve the Platform",
            "Process orders, notifications, and merchant dashboards",
            "Process payments and payouts via third-party providers",
            "Prevent fraud, abuse, and illegal activity",
            "Comply with law and enforce our Terms",
            "Communicate service updates (and marketing only where permitted)",
          ],
        },
        {
          heading: "3. Sharing",
          paragraphs: [
            "We share data with processors who help us run the service (hosting, email, analytics if enabled, payment providers such as NotchPay/Fapshi or similar, and map/geocoding providers when you pin delivery zones).",
            "Merchants see order and customer details needed to fulfill purchases. Public storefronts show catalog content and published reviews (not reviewer email).",
            "We may disclose data if required by law or to protect rights, safety, and security.",
          ],
        },
        {
          heading: "4. International transfers",
          paragraphs: [
            "Infrastructure or processors may be located outside Cameroon. Where we transfer data, we take reasonable contractual and technical measures appropriate to the service.",
          ],
        },
        {
          heading: "5. Retention",
          paragraphs: [
            "We retain account and order records for as long as needed to operate the service, meet legal/accounting requirements, and resolve disputes. You may request deletion of your merchant account subject to legal retention needs.",
          ],
        },
        {
          heading: "6. Security",
          paragraphs: [
            "We use reasonable technical and organizational measures (access controls, encryption in transit where supported). No method of transmission or storage is fully secure.",
          ],
        },
        {
          heading: "7. Your choices",
          paragraphs: [
            `Merchants can update store and account settings in the dashboard. For access, correction, or deletion requests, contact ${email}. Buyers should contact the merchant for order-specific questions; we may assist where we hold the data.`,
          ],
        },
        {
          heading: "8. Children",
          paragraphs: [
            "The Platform is not directed to children under 16. Do not create an account if you are under the applicable age of digital consent.",
          ],
        },
        {
          heading: "9. Contact",
          paragraphs: [`Privacy questions: ${email}.`],
        },
      ],
    },
    merchant: {
      slug: "merchant",
      title: "Merchant Terms",
      lastUpdated: LAST_UPDATED,
      intro: `These Merchant Terms supplement the Terms of Service and apply when you use ${siteName} to operate a storefront. If there is a conflict for merchant-specific topics, these Merchant Terms control.`,
      notLegalAdvice:
        "These terms allocate responsibility between the Platform and merchants. Have a lawyer review them for your business, especially if you sell regulated goods or ship internationally.",
      sections: [
        {
          heading: "1. Seller of record",
          paragraphs: [
            "You are the seller of record for goods and services offered in your catalog. You are responsible for product descriptions, pricing, availability, warranties, taxes, invoices, consumer rights, and after-sales support.",
            `${siteName} is not a party to the sale between you and your buyers.`,
          ],
        },
        {
          heading: "2. Content and compliance",
          paragraphs: [
            "You represent that you have rights to the content you upload and that your listings comply with applicable law (including advertising and product safety rules). We may remove content or suspend stores that appear unlawful or abusive.",
          ],
        },
        {
          heading: "3. Fulfillment and delivery",
          paragraphs: [
            "You decide whether to offer pickup and/or delivery. If you enable delivery, you must only cover areas you can actually fulfill (including mapped zones).",
          ],
          bullets: [
            "In-house drivers are your personnel or contractors; you remain responsible for their conduct and for delivery outcomes.",
            "External carriers (DHL, Chronopost, UPS, FedEx, national post, or others) are engaged by you. Tracking numbers you enter are for convenience; we do not guarantee carrier performance, insurance, or delivery times.",
            "Lost, damaged, delayed, or incorrect deliveries are your responsibility toward the buyer, subject to your agreements with carriers and local law.",
          ],
        },
        {
          heading: "4. Payments and payouts",
          paragraphs: [
            "Storefront payments and withdrawals use third-party processors and, where enabled, your own provider credentials (for example Fapshi BYO). You must keep credentials secure and comply with processor rules and KYC.",
            "Platform fees, holds, and payout review processes may apply as shown in the dashboard. Chargebacks or fraud may reverse credits.",
          ],
        },
        {
          heading: "5. Reviews",
          paragraphs: [
            "Verified buyers may review products after fulfillment. You must not coerce fake reviews or retaliate unlawfully against honest negative feedback. You may flag reviews that appear abusive; we may moderate.",
          ],
        },
        {
          heading: "6. Custom domains and branding",
          paragraphs: [
            "If you connect a custom domain, you must own or control that domain and keep DNS records accurate. You remain responsible for trademark use in your branding.",
          ],
        },
        {
          heading: "7. Data of your customers",
          paragraphs: [
            "Order customer data is provided so you can fulfill and support orders. Use it lawfully, keep it secure, and do not sell it for unrelated purposes without a lawful basis and notice.",
          ],
        },
        {
          heading: "8. Suspension",
          paragraphs: [
            "We may limit or suspend storefronts for unpaid fees, suspected fraud, legal risk, or Terms violations. You should export critical data regularly.",
          ],
        },
        {
          heading: "9. Contact",
          paragraphs: [`Merchant support: ${email}.`],
        },
      ],
    },
    cookies: {
      slug: "cookies",
      title: "Cookie Notice",
      lastUpdated: LAST_UPDATED,
      intro: `This Cookie Notice explains how ${siteName} uses cookies and similar technologies.`,
      notLegalAdvice:
        "Cookie rules vary by region. This notice describes our intended use; adjust with counsel if you add non-essential trackers.",
      sections: [
        {
          heading: "1. What cookies are",
          paragraphs: [
            "Cookies are small files stored on your device. We also use similar storage (local storage) for session and preference features.",
          ],
        },
        {
          heading: "2. Essential cookies",
          paragraphs: [
            "We use essential cookies to keep you signed in, protect security (for example CSRF), remember locale, and operate checkout/cart flows. These are required for the Platform to work.",
          ],
        },
        {
          heading: "3. Analytics and marketing",
          paragraphs: [
            "If we enable analytics or marketing cookies, we will update this notice and, where required, request consent. Until then, assume only essential cookies are used by default on the core product.",
          ],
        },
        {
          heading: "4. Your controls",
          paragraphs: [
            "You can block cookies in your browser settings. Blocking essential cookies may break login or checkout. For privacy requests, see the Privacy Policy.",
          ],
        },
        {
          heading: "5. Contact",
          paragraphs: [`Questions: ${email}.`],
        },
      ],
    },
  }
}

function docsFr(siteName: string, email: string): Record<LegalDocSlug, LegalDocument> {
  return {
    terms: {
      slug: "terms",
      title: "Conditions d’utilisation",
      lastUpdated: LAST_UPDATED,
      intro: `Les présentes Conditions d’utilisation (« Conditions ») régissent votre accès et votre utilisation de ${siteName} (la « Plateforme »), un service logiciel qui aide les marchands à publier des catalogues, recevoir des commandes et gérer la livraison. En créant un compte ou en utilisant la Plateforme, vous acceptez ces Conditions.`,
      notLegalAdvice:
        "Ces documents sont des modèles opérationnels. Ils ne remplacent pas l’avis d’un avocat qualifié. Faites-les relire avant de vous y fier en cas de litige.",
      sections: [
        {
          heading: "1. Qui nous sommes",
          paragraphs: [
            `${siteName} fournit des outils logiciels. Nous sommes un intermédiaire technologique. Nous ne sommes pas le vendeur des biens listés par les marchands, ni un transporteur, ni une banque.`,
          ],
        },
        {
          heading: "2. Comptes",
          paragraphs: [
            "Vous devez fournir des informations exactes et protéger vos identifiants. Vous êtes responsable de l’activité sur votre compte. Nous pouvons suspendre les comptes qui violent ces Conditions ou la loi.",
          ],
        },
        {
          heading: "3. Rôle de la Plateforme",
          paragraphs: [
            "Les marchands utilisent la Plateforme pour afficher des catalogues, recevoir des commandes (WhatsApp ou paiement en ligne), gérer zones et partenaires de livraison, et encaisser via des prestataires tiers. Le contrat de vente est conclu entre le marchand et l’acheteur.",
          ],
          bullets: [
            "Nous ne contrôlons pas la qualité des produits, les stocks, les prix, les taxes ni le service client du marchand.",
            "Nous n’effectuons pas les livraisons. Les marchands peuvent utiliser leurs livreurs ou des transporteurs externes (ex. DHL). La performance du transporteur relève du marchand et du transporteur.",
            "Les paiements (y compris Mobile Money) sont traités par des prestataires tiers selon leurs propres conditions.",
          ],
        },
        {
          heading: "4. Usage acceptable",
          paragraphs: ["Vous ne devez pas utiliser la Plateforme pour :"],
          bullets: [
            "Vendre des biens illégaux ou du contenu portant atteinte aux droits d’autrui",
            "Harceler, frauder ou tromper les acheteurs ou autres utilisateurs",
            "Tenter un accès non autorisé ou perturber le service",
            "Publier de faux avis ou des avis manipulatifs",
          ],
        },
        {
          heading: "5. Avis clients",
          paragraphs: [
            "Les acheteurs peuvent laisser un avis produit après une commande livrée/terminée. Ils garantissent l’honnêteté de leur retour. Les marchands peuvent signaler les abus. Nous pouvons masquer ou supprimer les avis illégaux, diffamatoires ou spam.",
          ],
        },
        {
          heading: "6. Frais et abonnements",
          paragraphs: [
            "Les offres payantes, frais plateforme et retraits sont décrits dans le tableau de bord. Les frais peuvent évoluer avec préavis.",
          ],
        },
        {
          heading: "7. Propriété intellectuelle",
          paragraphs: [
            `Le logiciel, la marque et la documentation appartiennent à ${siteName} ou à ses concédants. Les marchands conservent leurs contenus et nous concèdent une licence pour les héberger et les afficher afin d’exploiter le service.`,
          ],
        },
        {
          heading: "8. Avertissements",
          paragraphs: [
            "LA PLATEFORME EST FOURNIE « EN L’ÉTAT ». DANS LES LIMITES AUTORISÉES PAR LA LOI, NOUS EXCLUONS LES GARANTIES IMPLICITES. NOUS NE GARANTISSONS PAS UN FONCTIONNEMENT ININTERROMPU.",
          ],
        },
        {
          heading: "9. Limitation de responsabilité",
          paragraphs: [
            "Dans les limites permises par la loi, nous ne sommes pas responsables des dommages indirects, perte de profits ou d’exploitation. Notre responsabilité globale sur douze mois est limitée aux frais que vous nous avez payés sur cette période (ou zéro pour l’offre gratuite).",
            "Nous ne sommes pas responsables des produits du marchand, des litiges acheteur–marchand, des retards transporteurs, ni des pannes des prestataires de paiement.",
          ],
        },
        {
          heading: "10. Indemnisation",
          paragraphs: [
            "Vous indemniserez la Plateforme des réclamations liées à vos contenus, produits, choix de livraison (y compris transporteurs externes), mauvais usage ou violation des Conditions ou de la loi.",
          ],
        },
        {
          heading: "11. Droit applicable",
          paragraphs: [
            "Ces Conditions sont régies par le droit de la République du Cameroun. Les parties tenteront d’abord une résolution amiable. À défaut, les tribunaux compétents du Cameroun peuvent être saisis, sous réserve des protections consommateurs impératives.",
          ],
        },
        {
          heading: "12. Modifications et contact",
          paragraphs: [
            `Nous pouvons mettre à jour ces Conditions en publiant une nouvelle version. L’usage continu vaut acceptation. Contact : ${email}.`,
          ],
        },
      ],
    },
    privacy: {
      slug: "privacy",
      title: "Politique de confidentialité",
      lastUpdated: LAST_UPDATED,
      intro: `Cette politique explique comment ${siteName} collecte, utilise et partage les données personnelles.`,
      notLegalAdvice:
        "Ce document est un modèle de transparence, pas un avis juridique. Consultez un conseil pour votre situation.",
      sections: [
        {
          heading: "1. Données collectées",
          paragraphs: ["Selon l’usage, nous pouvons traiter :"],
          bullets: [
            "Compte : nom, e-mail, hash du mot de passe",
            "Boutique et catalogue : produits, images, prix, zones et points carte",
            "Commandes : nom, téléphone, livraison, références de paiement",
            "Partenaires de livraison : livreurs ou transporteurs, numéros de suivi",
            "Avis : note, texte, nom affiché lié à une commande",
            "Données techniques : IP, appareil, journaux de sécurité",
            "Facturation et portefeuille pour abonnements et retraits",
          ],
        },
        {
          heading: "2. Finalités",
          paragraphs: ["Nous utilisons les données pour :"],
          bullets: [
            "Fournir, sécuriser et améliorer la Plateforme",
            "Traiter commandes et tableaux de bord marchands",
            "Paiements et retraits via prestataires tiers",
            "Prévenir fraude et abus",
            "Respecter la loi et nos Conditions",
          ],
        },
        {
          heading: "3. Partage",
          paragraphs: [
            "Nous partageons des données avec des sous-traitants (hébergement, e-mail, paiements, géocodage pour les zones).",
            "Les marchands voient les données nécessaires à la livraison. Les avis publiés n’affichent pas l’e-mail du client.",
            "Divulgation possible si la loi l’exige ou pour protéger la sécurité.",
          ],
        },
        {
          heading: "4. Transferts",
          paragraphs: [
            "Des traitements peuvent avoir lieu hors du Cameroun, avec des mesures raisonnables selon le service.",
          ],
        },
        {
          heading: "5. Conservation",
          paragraphs: [
            "Conservation aussi longtemps que nécessaire pour le service, les obligations légales et les litiges.",
          ],
        },
        {
          heading: "6. Sécurité",
          paragraphs: [
            "Mesures techniques et organisationnelles raisonnables. Aucun système n’est totalement sûr.",
          ],
        },
        {
          heading: "7. Vos droits",
          paragraphs: [
            `Mise à jour via le tableau de bord. Demandes d’accès/suppression : ${email}.`,
          ],
        },
        {
          heading: "8. Enfants",
          paragraphs: [
            "Service non destiné aux moins de 16 ans.",
          ],
        },
        {
          heading: "9. Contact",
          paragraphs: [`Questions confidentialité : ${email}.`],
        },
      ],
    },
    merchant: {
      slug: "merchant",
      title: "Conditions marchand",
      lastUpdated: LAST_UPDATED,
      intro: `Ces Conditions marchand complètent les Conditions d’utilisation lorsque vous exploitez une boutique sur ${siteName}.`,
      notLegalAdvice:
        "Faites relire ces conditions par un avocat, surtout pour les produits réglementés ou l’international.",
      sections: [
        {
          heading: "1. Vendeur",
          paragraphs: [
            "Vous êtes le vendeur des biens proposés. Vous êtes responsable des descriptions, prix, stocks, garanties, taxes et service après-vente.",
            `${siteName} n’est pas partie au contrat de vente avec vos clients.`,
          ],
        },
        {
          heading: "2. Contenu",
          paragraphs: [
            "Vous garantissez disposer des droits sur vos contenus et le respect de la loi. Nous pouvons retirer du contenu illicite.",
          ],
        },
        {
          heading: "3. Livraison",
          paragraphs: [
            "Si vous activez la livraison, limitez-vous aux zones que vous pouvez réellement servir.",
          ],
          bullets: [
            "Livreurs internes : vous restez responsable de leur conduite et des livraisons.",
            "Transporteurs externes (DHL, etc.) : engagés par vous ; le suivi saisi est indicatif ; nous ne garantissons pas leur performance.",
            "Retards, pertes ou dommages : votre responsabilité envers l’acheteur, selon vos contrats et la loi.",
          ],
        },
        {
          heading: "4. Paiements",
          paragraphs: [
            "Paiements et retraits via prestataires tiers et, le cas échéant, vos clés (ex. Fapshi). Respectez KYC et règles processeur. Des frais plateforme peuvent s’appliquer.",
          ],
        },
        {
          heading: "5. Avis",
          paragraphs: [
            "Les acheteurs vérifiés peuvent noter après fulfillment. Pas de faux avis. Vous pouvez signaler les abus.",
          ],
        },
        {
          heading: "6. Domaines",
          paragraphs: [
            "Vous devez contrôler le domaine personnalisé et le DNS. Respectez les marques.",
          ],
        },
        {
          heading: "7. Données clients",
          paragraphs: [
            "Utilisez les données de commande de façon licite et sécurisée, uniquement pour servir la relation commerciale.",
          ],
        },
        {
          heading: "8. Suspension",
          paragraphs: [
            "Suspension possible pour impayés, fraude, risque juridique ou violation des Conditions.",
          ],
        },
        {
          heading: "9. Contact",
          paragraphs: [`Support marchand : ${email}.`],
        },
      ],
    },
    cookies: {
      slug: "cookies",
      title: "Politique de cookies",
      lastUpdated: LAST_UPDATED,
      intro: `Cette notice explique l’usage des cookies par ${siteName}.`,
      notLegalAdvice:
        "Les règles cookies varient selon les pays. Adaptez avec un conseil si vous ajoutez des trackers non essentiels.",
      sections: [
        {
          heading: "1. Cookies",
          paragraphs: [
            "Fichiers stockés sur votre appareil, et technologies similaires (stockage local) pour session et préférences.",
          ],
        },
        {
          heading: "2. Cookies essentiels",
          paragraphs: [
            "Connexion, sécurité, langue, panier/commande. Nécessaires au fonctionnement.",
          ],
        },
        {
          heading: "3. Analytique / marketing",
          paragraphs: [
            "S’ils sont activés, cette notice sera mise à jour et un consentement demandé si requis. Par défaut, cookies essentiels uniquement.",
          ],
        },
        {
          heading: "4. Contrôles",
          paragraphs: [
            "Vous pouvez bloquer les cookies dans le navigateur ; les cookies essentiels sont nécessaires au login.",
          ],
        },
        {
          heading: "5. Contact",
          paragraphs: [`Questions : ${email}.`],
        },
      ],
    },
  }
}

export const LEGAL_SLUGS: LegalDocSlug[] = [
  "terms",
  "privacy",
  "merchant",
  "cookies",
]

export function getLegalDocument(
  slug: LegalDocSlug,
  locale: string
): LegalDocument {
  const siteName = getSiteName()
  const email = supportEmail()
  const pack = locale.startsWith("fr") ? docsFr(siteName, email) : docsEn(siteName, email)
  return pack[slug]
}

export function isLegalSlug(value: string): value is LegalDocSlug {
  return (LEGAL_SLUGS as string[]).includes(value)
}
