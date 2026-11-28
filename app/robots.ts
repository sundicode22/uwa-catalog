import type { MetadataRoute } from "next"
import { absoluteUrl } from "@/lib/seo/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/c/"],
        disallow: [
          "/dashboard/",
          "/admin/",
          "/login",
          "/signup",
          "/api/",
          "/*/dashboard/",
          "/*/admin/",
          "/*/login",
          "/*/signup",
          "/*/orders/",
          "/c/*/orders/",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl(""),
  }
}
