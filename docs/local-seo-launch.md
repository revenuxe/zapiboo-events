# Local SEO implementation and launch checks

The site's business details come from `src/lib/seo.ts`:

- Name: Zapiboo
- Address: 575, 8th Main Rd, HBR Layout 5th Block, HRBR Layout, Nagavara, Bengaluru, Karnataka 560043
- Phone: +91 98862 85028
- Preferred domain: https://www.zapiboo.com

The address and click-to-call phone appear in the site footer and contact page. One LocalBusiness identity is shared across pages; individual neighbourhoods are service areas, not additional branches. Structured data deliberately omits unverified coordinates, hours, prices, ratings and reviews. The map link searches the supplied address; replace it with the verified Business Profile map link once available.

Service and option pages have individual titles, descriptions, canonical URLs, Service and BreadcrumbList markup. Area pages have location-specific titles, descriptions, planning guidance, service links and FAQs. Query parameters retain enquiry context but canonicalize to the main service URL. FAQ markup represents visible answers; it does not promise a Google rich result. Public canonical pages appear in `/sitemap.xml`; private routes are excluded. The apex domain permanently redirects to the www domain with paths and query parameters preserved.

After deployment:

1. Claim or verify the Google Business Profile. Use exactly the same business name, address and phone. Confirm the real category, operating hours, appointment rules and service area. If this is a service-area business that does not receive customers at the address, configure address visibility according to Google's Business Profile rules.
2. Verify the domain in Google Search Console, ideally using DNS. The code also supports `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` for a verification token. Submit `https://www.zapiboo.com/sitemap.xml` and inspect the homepage, contact, main service and HBR Layout URLs.
3. Run Google's Rich Results Test on the deployed URLs. Local automated checks validate JSON parsing, business identity, address, phone, canonical URLs, accessible images and sitemap contents, but are not Google's own validation.
4. Add genuine completed-event photographs, accurate project details and customer reviews with permission. Improve local pages with first-hand venue and setup information as projects are completed. Do not publish invented testimonials, star ratings, guaranteed availability or cloned location pages solely for keywords.
5. Monitor indexing, search queries, calls and completed enquiry forms. Review real-user Core Web Vitals after enough traffic is available. Rankings and result appearance depend on Google and competition; schema is not a placement guarantee.

References:
- https://developers.google.com/search/docs/appearance/structured-data/local-business
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://support.google.com/business/answer/3038177
