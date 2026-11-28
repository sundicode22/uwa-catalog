/** Force a social-friendly 1200×630 crop when the image is on Cloudinary. */
export function toOgImageUrl(url: string) {
  if (!url.includes("res.cloudinary.com")) return url
  if (url.includes("/upload/")) {
    return url.replace(
      "/upload/",
      "/upload/c_fill,w_1200,h_630,g_auto,f_auto,q_auto/"
    )
  }
  return url
}
