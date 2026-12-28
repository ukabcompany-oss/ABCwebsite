# Editorial UI preview — internal review

Branch: `feature/editorial-ui-preview`. Based on production commit `6d66f222bbc27245360e5ce4bb6b3d5ac4dffeb7`.

## Scope
Home page rebuilt with a photographic hero, dark header, warm gold accents, large serif headings, maker story, collection, wedding package feature, process, testimonial and enquiry. Secondary pages keep their existing content with shared navigation, footer and visual theme. Existing prices, images, form consent and service loaders are preserved. No TABI branding, images or testimonial copy is included. Reference: https://tabicakes.co.uk/.

## Test steps
1. Open the Cloudflare branch preview. Confirm DESIGN PREVIEW appears at the top.
2. Check Home, Meet Janu, Gallery, Packages, Flavours and Enquire at desktop and phone widths.
3. Open/close the mobile menu using touch and keyboard, including Escape.
4. Review text, photograph crops, prices and package links; submit requested edits through chat.
5. Test first-visit cookie banner, reject, customise, saved choice and withdrawal. Optional enquiry form must remain blocked until allowed. Do not submit real enquiry data during tests.
6. Test gallery image opening/closing, brochure download and direct email/telephone alternatives.

## Isolation and release
Only this branch may be updated. Do not merge into main, change Cloudflare production branch, DNS or custom domains without explicit owner approval. Production remains unchanged. The preview is link-accessible, not password-protected; noindex headers/meta discourage indexing but are not access control. Do not put private customer data in it.

Before any future release, remove preview-only noindex headers/meta and preview notices on the release branch, reinstate production robots/sitemap settings, recheck SEO and consent, and ask the owner to approve the concrete preview. Never deploy this test branch directly to the production domain.

## Design guidance
Used the requested nextlevelbuilder/ui-ux-pro-max-skill guidance and design-system search. Applied its hierarchy, visible focus, contrast, touch-target, responsive and reduced-motion rules. Its generic pink soft-UI suggestion did not match the observed reference; chose a dark editorial design with warm gold and serif headings instead.

## Text and hero iteration
Aligned headings to warm ivory, body text to a lighter warm neutral and actions to gold; testimonial section now keeps the dark theme. Light consent panels retain dark text. Added three cake-photo hero slides with a crossfade, previous/next, pause/play, reduced-motion default pause, and pause on hover, focus and hidden tabs. Manual selection pauses autoplay. Images remain local. SVG arrows replace missing font glyphs.

## Soft backdrop iteration
Home story, kind-words and final enquiry now use low-opacity decorative wedding-cake photographs selected from the site's gallery. Hero slides use gallery wedding cakes too. Native anchor scrolling and lightweight section reveals provide motion without taking over mouse/touch scrolling; reduced-motion disables both. Removed the standalone tilted menuslb.webp photo from Menu, retaining its top photo strip and flavour content.

## Five premium quick wins
Feathered decorative image edges with gradient masks. Hero now uses existing 2831px, 2778px and 2000px-wide photographs, replacing the small originals. Navigation is 13px desktop / 14px mobile, body text 16px. Slideshow controls sit in a separate bar below the hero. On phones, cookie settings stays available in the footer without floating over the image controls. Phone hero spacing and title sizing are tighter. No live-domain changes are authorised.

## One-time hero video
Replaced the three-photo hero slideshow with the owner's Video40121new.mp4, optimised as videos/cake-hero.mp4: H.264, upright 720 × 1280, 30fps, fast-start MP4, all audio streams removed. The full clip plays once per page load and holds its final frame; replay is manual. The first frame provides the poster and error/no-JavaScript fallback. Reduced-motion and data-saving visitors load only the poster until they choose Play. Hidden tabs pause playback without restarting it. The single Pause/Play/Replay control retains the existing control-bar styling. Foreground content, overlay, sizing and all other pages remain unchanged. Portrait footage fills the existing hero with a centre crop on wide screens. Run `node --test tests/hero-video.test.cjs` and verify the branch preview before release.

## Owner-selected scroll backgrounds
Use E01A3129.webp as story-left.webp, FroyleParkStyledWedding-212.webp as story-right.webp, shoot-569.webp as packages-backdrop.webp and PIPPAVOLANSPHOTOGRAPHYFroyleParkStyledShoot-5544.webp as enquiry-backdrop.webp, all under images/index/. Uploaded WebP bytes are retained. Story and enquiry replace their existing decorative images; the home package feature uses the supplied photograph behind its existing copy. The actual Packages page is unchanged. Three sections reveal their photographs on approach and apply a clamped ±32px background offset during native scrolling. Only nearby backgrounds update, batched with requestAnimationFrame. Reduced motion removes both reveal and movement, including preference changes; no JavaScript/observer support leaves static imagery visible. Text, links, colour tokens and hero video are preserved. Check desktop and phone crops and text contrast before release.

## Scroll-scrubbed Meet Janu reveal
The owner requested a slower reveal specifically for Meet Janu, using the 13-18-22.mp4 reference. Its images now move up to ±120px behind the section and progressively reveal with scroll position. The heading, first paragraph, second paragraph and story link fade/slide in sequentially. Scrolling back reverses the reveal; there is no timed animation or scroll trapping. Keyboard focus exposes all story text, and reduced motion/no-script fallbacks show everything statically. Package/enquiry motion, image assignments, text, fonts, colour tokens and hero playback remain unchanged. Run `node --test tests/*.test.cjs` and check the story at desktop and phone widths.
