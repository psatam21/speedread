# DECISIONS.md - BriskRead (speedread)

## Current state
**Goal:** Grow organic search traffic to briskread.com, a free, ad-supported online speed reader (Astro 7 static site on Vercel), monetize with AdSense, and redesign it to feel clearly premium.
**Deadline:** none
**Where we are:** 2026-12-04: AdSense rejected; humanizer hidden and fake detector scores removed (039bbe0), 3 tools live (ec7552d). Built on branch adsense-fix, NOT yet pushed: Audio Sync natural-speech fix (whole-sentence pieces, next piece pre-queued, paragraph pauses, one steady rate, cap 180 wpm) and 4 new tools: /word-unscrambler, /anagram-solver (ENABLE word list in public/data/words.txt), /font-generator, /time-card-calculator. Next: Prathamesh resubmits AdSense; pick next tools (time calculator, word finder lead). Setup otherwise unchanged: publisher ca-pub-1868345401887418 (src/data/adsense.ts), ads.txt live, units TOP 9516852113 / MID 1133743876, Auto ads OFF, 0 ads on blog.
**Open questions:**
- Extension 2.0.0 is live on the Chrome Web Store (listing ID kamganiglbbklenochlnebhbbdokanpp, URL in src/data/extension.ts); /extension now has an Add to Chrome button. 2.0.1 (Listen fix, centred Flow, small window, Save, Sections) uploaded by Prathamesh for review 2026-11-28; confirm it goes live.
- Push adsense-fix (speech fix + 4 tools). Extension still has the old speech chunking (chrome-extension/lib/reader-core.js no longer matches the site's); port it in the next extension release. AdSense resubmitted? Check Policy center for the exact rejection reason.
- AdSense approval pending (days to weeks). Payments: Prathamesh adds payout/tax details in AdSense when prompted (threshold-based).
- Bing: import site from Search Console in Bing Webmaster Tools (needs Prathamesh's sign-in).
- Local OneDrive checkout: OneDrive sync client was not serving files on 2026-11-28, so git failed there; pull origin/master once OneDrive is back.

## Decision log
### 2026-12-04 - Audio Sync speaks like a person reading: sentence pieces, no gaps, steady rate, 180 wpm cap
**Decided:** (Prathamesh picked fix A over an in-browser neural voice or a paid API) Speech pieces end only at sentence ends and never cross a paragraph; a sentence is split only past ~286 chars (local voices) or ~195 (Google voices), at a clause mark. The next piece in a paragraph is queued while the current one plays. Paragraphs get a 450ms pause. One speaking rate per paragraph instead of per piece. Spoken pace capped at 180 wpm (was 240).
**Why:** Pieces were cut at commas or between words and each waited for the previous to end, so the voice dropped its pitch mid-thought and went silent ~0.45s (measured, Microsoft Mark). Per-piece rates made the voice speed up and slow down. 200 wpm measured as 1.55x on Mark, still rushed. Measured after: gaps ~30ms inside a paragraph, ~480ms between paragraphs. Paid TTS (ElevenLabs) rejected on cost per listen; Kokoro in-browser voice left as a later option B.
**Consequence:** Audio Sync visuals run at most 180 wpm. The extension keeps the old behaviour until its reader-core.js is updated and re-released.

### 2026-12-04 - Next four tools picked by search data: unscrambler, anagram, fonts, time card
**Decided:** (Prathamesh's pick from Claude's research) Built /word-unscrambler + /anagram-solver (one engine, ENABLE public-domain list, 172,823 words, 450 KB gzipped, fetched on first search), /font-generator (22 Unicode styles), /time-card-calculator (weekly hours, daily + weekly overtime, pay). Second research round ranked time calculator (US 346k/mo, Moz difficulty 17) and word finder (337k, difficulty 20) next; both reuse these engines.
**Why:** Moz US data: word unscrambler 842k/difficulty 20, font generator 417k/35, time card 103k/33 with ~$7 CPC. Skipped: white noise (56% click share), sudoku (difficulty 64), HEIC to JPG (53), PDF tools (owned by big sites), YouTube to MP3 (copyright, breaks AdSense policy), Wordle/Connections (NYT IP, daily upkeep).
**Consequence:** Word-game pages broaden BriskRead beyond reading; keep each page with real how-to and FAQ text so they don't read as thin content.

### 2026-12-04 - Free high-traffic tools replace the humanizer slot
**Decided:** (Prathamesh's pick) Build a word & character counter, a case converter & text cleaner, and a typing speed test. Prathamesh skipped Claude's text-to-speech suggestion. All run fully in the browser, with no AI and no upload. Word counter takes the humanizer's header-nav spot; all three sit in the footer Tools group. Each has a tested pure core in public/*.js, scripts/test-*.mjs, and over 400 words of how-to/FAQ text before its one MID ad.
**Why:** These are high-volume searches (likely), they fit a reading site, and none carry AdSense policy risk. Typing scores use the standard 5-characters-per-word rule; personal bests are kept in localStorage only.
**Consequence:** Any new tool follows the same pattern: a pure core, a node test, an entry in the SEO checklist's FAQ list, PAGE_CRUMBS, and footer + llms.txt.

### 2026-12-04 - AdSense rejection: humanizer hidden, fake detector scores removed
**Decided:** /humanizer is hidden until AdSense approves (noindex, no ad, no internal links, out of sitemap and llms.txt) instead of deleted. The made-up per-detector scores (Turnitin, GPTZero, Copyleaks etc., just multiples of one heuristic, labelled "7-Detector Bypass" in code) are deleted outright. Prathamesh wants a high-traffic tool to take its slot. Homepage testimonials stay: Prathamesh confirmed they are real users.
**Why:** AdSense rejected the site under programme policies. Technical checks passed (site up, HTTPS redirect, ads.txt, ad code in head, robots open), so content policy is the likely cause; AI humanizers fall under the "enabling dishonest behaviour" rule, and Google reads all pages and public JS, not just linked ones. Rejected: reframe-only (highest re-rejection risk).
**Consequence:** Don't relink /humanizer or put ads on it before approval. Any replacement tool needs real explanatory text on the page before it carries an ad.

### 2026-11-28 - Extension 2.0.1: small window, Save, Sections; focus letter kept but optional
**Decided:** The in-page reader gets a small-window view (480x340, bottom-right, page stays usable; keys go to the page unless the reader has focus), a Save button (read-later queue), and a Sections menu from the page's headings. Listen now starts reading if paused. Claude kept the coloured focus letter on by default, drew it at normal weight instead of extra-bold, and added a setting to turn it off.
**Why:** Prathamesh reported Listen staying silent (the old ranking picked Google's online voice, silent at 350 wpm), Flow not centred, the bold centre letter looking odd, and asked for a pop-up view, save-for-later and sections. The focus letter is how RSVP readers stop eye movement, so removing it outright was rejected.
**Consequence:** Extension reader-core.js is again a verbatim copy of the site's; ext-core.voiceList wraps the site's curateVoices for non-English pages. Short headings are now part of the extracted text, so saved resume positions from 2.0.0 won't match once.

### 2026-11-28 - Audio Sync word timing: exact where the voice reports words, estimated elsewhere
**Decided:** All six modes (Flash, Focus, Phrase, Flow, Bionic, Page) mark the spoken word; Bionic and Page now render one span per word. Voices that send word-boundary events drive the display directly (measured: 100% of words within 21ms of the voice in every mode, Microsoft Mark, Chrome). Google network voices send none, so word times are estimated from syllables and punctuation pauses, with the voice's speed learned per syllable and sentence-sized chunks (120 chars) that re-sync at each end. Measured: median ~20-150ms, worst ~0.65s.
**Why:** Prathamesh asked for every mode to show the word at the right time. Bionic and Page showed no spoken word at all, a replay queue let text fall behind, and Focus re-measured every word per step (lag on long texts). Words-per-minute learning was rejected: too noisy between chunks of long vs short words.
**Consequence:** Google-voice sync can't be exact without boundary events; it is the reason those voices rank last. Timing model lives in public/reader-core.js (ttsWordWeights, ttsChunkPlan, updateTTSUnitMs); refit the weights if a new default voice is chosen.

### 2026-11-28 - Audio Sync: reliable voices first, speech capped at 1.6x, 6-voice English list
**Decided:** (Prathamesh's call: "keep a limited number of voices") Audio Sync defaults to Edge Natural, then Apple Enhanced, then device voices (Windows Chrome: Microsoft Mark); Google network voices rank last. The voice menu shows at most 6 English voices. Speech rate is capped at 1.6x (~240 wpm); above that the visuals slow to the voice.
**Why:** Google's network voices (the old Chrome default) sounded like "blabbering in a different language" at 2x+, never start above 2.0, send no word-boundary events, and drop chunks at random. Device voices start in ~0.1s and report word timing. Rejected: keeping Google as default with fixes only (still flaky and garbled at speed).
**Consequence:** Audio Sync is no longer faster than ~240 wpm; the WPM slider above that applies to silent reading. Ranking lives in public/reader-core.js (voiceScore/curateVoices). The extension still uses the old ranking; align it in 2.0.1.

### 2026-11-28 - Chrome Web Store submission is manual; extension verified for release
**Decided:** Ship extension 2.0.0 as built (not a rebuild). Fixed the extractor for docs pages whose <main> wraps small <article> cards. Prathamesh does the Chrome Web Store dashboard steps by hand from chrome-extension/store/PUBLISHING.md and LISTING.md.
**Why:** Chrome forbids extensions (Claude in Chrome) from scripting Web Store pages, and the app's built-in browser cannot load the Web Store. 20/20 e2e tests pass (on Edge; Playwright's Chromium 151 fails to start on this Windows build) and 14/19 live sites read cleanly; misses were bot walls, a maintenance page and a near-empty homepage. Spoofing a user agent to get past bot walls was rejected as evasion.
**Consequence:** Run e2e with EXT_CHANNEL=msedge. After approval, update /extension with the store link and an Add to Chrome button.

### 2026-11-28 - Minimal ads layout; AdSense ID committed to code
**Decided:** Manual display units only, Auto ads OFF: TOP+MID on home, one unit per tool page, none on blog posts. Publisher and slot IDs live in src/data/adsense.ts (env vars still override), because the Vercel connector lacks env-var permission and these IDs are public anyway.
**Why:** Prathamesh wants minimal ads that still monetize. Ad-free blog posts keep the pages AI engines cite clean. Rejected Auto ads: Google decides placement and count.
**Consequence:** To add or move ads, edit AdSlot usage, not AdSense settings. If Auto ads is ever switched on in AdSense, it overrides this layout.

### 2026-11-28 - AI-search playbook adopted minus link schemes; humanizer repositioned; testimonials kept
**Decided:** (Prathamesh's call) Follow the Reddit "GEO" playbook: question pages, Bing indexing, listicle/review/comparison/alternative posts. Claude skipped link swaps and paid mentions. Humanizer copy no longer mentions detectors, Turnitin or bypassing. Homepage testimonials stay (Prathamesh: "not a point"). Ads: manual units only, auto ads off, for few ads.
**Why:** Reciprocal and unlabelled paid links are Google link spam, a risk for a domain seeking AdSense. Detector-bypass marketing conflicts with AdSense policy on enabling dishonest behaviour. Comparison posts state competitor details "as of November 2026" because third-party pricing sources conflict.
**Consequence:** New comparison posts must include a disclosure, a dated competitor caveat and a section where the competitor wins. Any paid mention must carry rel="sponsored". Testimonial risk (FTC fake-review rule) remains Prathamesh's accepted risk.

### 2026-10-19 - Redesign direction A (Paper and Pen) chosen; phase 1 shipped
**Decided:** (Prathamesh's call) Direction A: cream paper #f6f2e9, ink #1e1b16, red pen #a3290f (dark #ff8a6b), highlighter wash #ffee9e; Newsreader (display/serif), Hanken Grotesk (UI), Geist Mono (labels); square-ish radii; no aurora, glass, glow or spinning rings. The reader stage and the "three ways in" band stay dark ink in both themes. Phase 1 (tokens, header/footer, homepage hero, serif blog body) went live via another session's commit c828c4d before review.
**Why:** Serif column suits SEO/blog pages; light pages carry ads better; the highlighter is the signature that separates it from ElevenReader's newsprint look. All text pairs checked at >= 4.5:1.
**Consequence:** Restyle through tokens in global.css first; hardcoded colours in index.astro are the remaining debt. Logo swapped to ink tile + highlighter glyph (Prathamesh's call); regenerate any brand asset with scripts/generate-brand-assets.mjs, make-og.mjs, generate-webp-images.mjs. The Chrome extension follows it too (icons from brand-mark.png, chrome-extension/styles/tokens.css, bundled fonts, store images).

### 2026-10-19 - Chrome extension 2.0: free premium quality, zero host permissions
**Decided:** (Prathamesh's call) "Premium" means premium quality, free, beating what competitors paywall: read-aloud with synced highlighting, bionic on the live page, PDF reading (plus resume, themes, selection-aware shortcut). Claude also cut every host permission and the briskread.com content-script handoff, so the extension installs with no permission warnings; saved links and "Speed read linked page" open briskread.com/?url= instead. Bionic shortcut is Alt+Shift+K because Chrome silently rejects Alt+Shift+B (its bookmarks-bar shortcut) and Alt+Shift+R.
**Why:** A paid tier would reverse the site's free + ads decision (98575b4). No-warning installs convert better and review faster; the handoff only served a minor feature. Rejected: OCR, ePub, stats, sync in the extension (weight without a switching reason).
**Consequence:** Keep the extension permission-free; any feature needing host access must justify a new install warning. The site's `sr_extension_article` sessionStorage handoff is no longer written by the extension, but the new site tools still use it, so keep it. tokens.css is the only file to change for the redesign.

### 2026-10-19 - Three adjacent tools added; AI-detection bypasser declined
**Decided:** (Prathamesh's call) Build /words-to-minutes, /teleprompter and /readability-checker as client-side tools that hand text to the reader via the existing `sr_extension_article` sessionStorage handoff. Claude declined to build a Turnitin/AI-detector bypasser ("Turnitout"-style) even when Prathamesh overrode the objection; offered instead an honestly marketed "simplify this text" rewriter next to the readability checker (not started, awaiting a yes).
**Why:** Tools reuse existing pacing/TTS code and stay on-topic (reading/text) for topical relevance. The bypasser's purpose is evading academic-integrity checks; it also conflicts with Google publisher policy on enabling dishonest behaviour, which threatens the AdSense plan.
**Consequence:** Don't plan revenue around a detection-bypass product in this project with Claude.

### 2026-10-19 - Blog author is Prathamesh Satam; bionic converter merged into /bionic-reading
**Decided:** (Prathamesh's call) Posts carry a Person author "Prathamesh Satam" in BlogPosting schema, the visible byline and meta author, linking to /about#author. /bionic-reading-converter is deleted; its converter widget and copy now live on /bionic-reading, the old URL 308s there, and all links point to /bionic-reading#converter.
**Why:** A named author is a stronger trust signal than an Organization. The two bionic pages competed for the same queries and only the converter page had a working tool.
**Consequence:** New posts get the author automatically via BlogPost.astro (AUTHOR constant). /bionic-reading owns both "bionic reading online" and "bionic text converter".

### 2026-10-19 - Performance fixes; hero entrance animation removed
**Decided:** Logo served as a 4 KB 96px PNG (was 561 KB at 28px, 58% of page weight). Inter 400/600 preloaded (the font swap was the only layout shift). Merriweather loads only when the reader's serif option is on. Root JS is network-first in the service worker (cache renamed briskread-v3). /images cached 7 days. Ad placeholders show only in dev. Hero copy no longer hides and replays after load.
**Why:** The hero text painted, vanished when a deferred script added .is-ready, then animated back in, a visible flash that also pushes LCP later. Cache-first root JS could pair new HTML with old JS after a deploy. Production showed dashed "Reserved advertisement space" boxes.
**Consequence:** Rejected for now: moving the Supabase client off non-account pages (53 KB gz, no measured speed gain, auth timing risk) and colour-contrast token changes (folded into the redesign).
### 2026-10-19 - One URL form: no trailing slash
**Decided:** Canonical URLs have no trailing slash (/rsvp-reader). astro.config `trailingSlash: 'never'`, vercel.json `trailingSlash: false` (308s /x/ to /x), Layout derives canonical from the slash-stripped path, llms.txt and blog URLs updated.
**Why:** Both /x and /x/ returned 200, canonicals and sitemap said /x/, but ~130 internal links pointed to /x. Picking /x matched every internal link (smallest diff). Rejected /x/: it matched what Google had seen as canonical but needed every internal link rewritten or a redirect hop on each click. The site is ~2 months old, so re-canonicalization cost is small.
**Consequence:** Never link to /x/ forms. New pages get the right canonical automatically. Expect Search Console to show "Page with redirect" for old /x/ URLs for a few weeks; that is normal.

### 2026-10-19 - www and security headers live in vercel.json
**Decided:** www.briskread.com 308s to the apex via a host-matched redirect in vercel.json. Security headers moved from public/_headers (a Cloudflare Pages file Vercel ignores) into vercel.json; _headers deleted.
**Why:** www served a full duplicate site; the security headers were never applied on Vercel.
**Consequence:** Cloudflare leftovers (wrangler.toml, wrangler devDependency, README deploy notes) are dead but untouched.

### 2026-10-19 - robots.txt: one group, /account crawlable
**Decided:** Single `User-agent: *` group with `Disallow: /api/`. /account is no longer disallowed.
**Why:** The old /account Disallow sat under the cohere-ai group, so it applied to no other crawler. And /account carries noindex, which Google can only see if allowed to fetch it. AI crawlers all match `*`, so the per-bot groups were redundant.
**Consequence:** Keep private pages out of search with `noindex` (Layout prop), not robots.txt.

### 2026-10-19 - Schema: site identity on homepage only; FAQ schema generated from visible FAQ
**Decided:** Organization/WebSite/SoftwareApplication JSON-LD renders only on `/`. Pages add their own via `<script slot="head">`. Homepage and /rsvp-reader FAQs render from one array that also builds FAQPage. Deleted the homepage WebApplication schema that still advertised a $9 offer.
**Why:** The $9 AggregateOffer survived the premium removal. Both FAQPage blocks had drifted from the visible FAQ (Google requires them to match). /rsvp-reader had FAQ schema with no visible FAQ.
**Consequence:** Never hand-write FAQ JSON-LD; add to the `faqs` array. noindex pages emit no canonical.

### 2026-10-19 - Blog runs on BlogPost layout + src/data/posts.ts
**Decided:** All posts use src/layouts/BlogPost.astro (BlogPosting + BreadcrumbList + optional FAQPage, byline with dates, related posts). src/data/posts.ts is the single registry for titles, descriptions and dates; blog index and sitemap lastmod read it. Author is the Organization for now.
**Why:** Each post hand-rolled its schema, so fields and dates drifted. og:type was "website" on posts.
**Consequence:** A new post = one posts.ts entry + one page using BlogPost. Bump `dateModified` in posts.ts when visible copy changes; the sitemap uses it.

### 2026-10-19 - Sitemap: real lastmod only, no changefreq/priority
**Decided:** Only blog posts carry lastmod (from posts.ts). Dropped build-time lastmod on every URL, and changefreq/priority.
**Why:** A lastmod equal to build time on every page is ignored by Google; changefreq/priority are ignored outright.
**Consequence:** Tool pages have no lastmod until there is a real date source.

### 2026-10-19 - Query ownership and title rewrites
**Decided:** `/` owns "free online speed reader" (title + H1 kicker). /blog/free-online-speed-reader is refocused on "no signup". Bionic queries: see the merge entry above. Titles trimmed to 45-60 chars, em dashes removed.
**Why:** Home, a blog post and two bionic pages were competing for the same queries.
**Consequence:** New pages should target a query no existing page owns (see the map in this entry's audit, 2026-10-19 session).

### 2026-10-19 - Claims softened to match the site's own research stance
**Decided:** Removed or hedged unsupported claims: "1000+ WPM" (now 100-1,000), "eliminates sub-vocalization", bionic "faster fixation", the Audio Sync "beats flash-only" thesis, dated competitor limits. Added a sourced "average reading speed" answer (Brysbaert 2019) to /reading-speed-test.
**Why:** /reading-speed-test already says 1,000+ WPM claims "do not survive testing"; other pages contradicted it. Trust signals matter for E-E-A-T.
**Consequence:** Keep new copy consistent with the research the site cites.
