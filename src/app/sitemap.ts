import type { MetadataRoute } from "next";
import { absoluteUrl, serviceAreas } from "@/lib/seo";
import { celebrationPages } from "@/lib/celebration-pages";
import { celebrationOptions, optionPath } from "@/lib/celebration-options";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/bangalore",
    "/areas",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    ...serviceAreas.map((a) => "/areas/" + a.slug),
    ...celebrationPages.map((c) => "/bangalore/" + c.id),
    ...celebrationOptions.map(optionPath),
  ].map((p) => ({ url: absoluteUrl(p) }));
}
