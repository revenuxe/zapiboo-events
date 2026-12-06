# Celebration service illustrations

Each subservice has a dedicated image, shared by its card and matching detail page:

- `public/services/celebrations/options/<option-slug>.webp`: detail image, at most 32 KiB.
- `public/services/celebrations/options/<option-slug>.thumb.webp`: card and related-service image, at most 7 KiB.
- `public/services/celebrations/specialties/<service-id>.webp`: dedicated specialty-page hero, at most 32 KiB.

`optionImage()` and `optionThumbnail()` resolve the same subservice consistently. Images on different neighbourhood pages can repeat when they represent the same service; unrelated subservices do not inherit a generic category image. Primary category artwork remains separate.

Artwork is generated using the built-in imagegen tool, with one prompt per illustration. The full prompt set is saved in `docs/service-image-prompts.json`. These are conceptual illustrations, not photographs of completed events.

`node scripts/prepare-service-illustrations.mjs <local-manifest.json>` converts generated PNG originals into transparent WebP images. The ignored local manifest contains each source file path, slug, kind, name and prompt. Original PNGs and reports stay out of the public website bundle. The conversion preserves transparency and reduces image dimensions only when needed to meet the byte budget. Cards use the small file directly and still receive responsive optimization through Next.js Image; the large hero uses its existing preload behavior.

`tests/e2e/service-images.spec.ts` verifies file existence, format, alpha transparency, size budgets and distinct image hashes across all subservices, then checks rendered card and hero references.
