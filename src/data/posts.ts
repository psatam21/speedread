// Single source of truth for blog posts. BlogPost.astro and blog/index.astro both read this.
// title has no " | BriskRead" suffix (BlogPost adds it). Dates are ISO YYYY-MM-DD.
export interface Post {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  /** On-page <h1>. */
  h1: string;
  /** Small label above the h1. */
  label: string;
  /** Last item of the breadcrumb. */
  crumb: string;
  /** One-line card text on /blog. */
  blurb: string;
}

export const posts: Post[] = [
  {
    slug: 'spreeder-review',
    title: 'Spreeder Review (2026): Worth the Lifetime Price?',
    description:
      'Hands-on Spreeder review: the speed e-reader, training exercises, 52 file formats, lifetime pricing and refund guarantee. Who should buy it and who should not.',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    h1: 'Spreeder review: is the lifetime plan worth it?',
    label: 'Reviews',
    crumb: 'Spreeder review',
    blurb: 'A trainer with a cloud library, sold once for life. Good for drills, overkill for quick reading.',
  },
  {
    slug: 'accelareader-review',
    title: 'AccelaReader Review: A Free RSVP Reader, Tested',
    description:
      'AccelaReader review after testing it: paste-and-play RSVP at 300 WPM, keyboard shortcuts, chunking and a bookmarklet. Fast and free, but limited for PDFs.',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    h1: 'AccelaReader review: simple, free, and limited',
    label: 'Reviews',
    crumb: 'AccelaReader review',
    blurb: 'The quickest RSVP reader to start, and what you give up for that simplicity.',
  },
  {
    slug: 'bionic-reading-review',
    title: 'Bionic Reading Review (2026): Does It Work?',
    description:
      'Bionic Reading review: the app, fonts and Word add-in, the free tier limit, pricing, and what independent studies found about speed and comprehension.',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    h1: 'Bionic Reading review: comfortable for some, not faster for most',
    label: 'Reviews',
    crumb: 'Bionic Reading review',
    blurb: 'Fifteen products built on one idea. What it does well, and what the research says.',
  },
  {
    slug: 'spreeder-alternatives',
    title: 'Spreeder Alternatives: 5 Free Speed Readers (2026)',
    description:
      'Free Spreeder alternatives compared: browser RSVP readers, bionic tools and audio-synced speed reading. What each does best, PDF support and real costs.',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    h1: 'Spreeder alternatives in 2026: 5 free options',
    label: 'Alternatives',
    crumb: 'Spreeder alternatives',
    blurb: 'Five free tools that cover what Spreeder does, and where each one beats it.',
  },
  {
    slug: 'briskread-vs-spreeder',
    title: 'BriskRead vs Spreeder: Which Speed Reader Fits You?',
    description:
      'BriskRead vs Spreeder side by side: reading modes, audio, PDF and EPUB support, training courses, privacy and price. An honest pick for each kind of reader.',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    h1: 'BriskRead vs Spreeder: an honest comparison',
    label: 'Comparisons',
    crumb: 'BriskRead vs Spreeder',
    blurb: 'Training courses vs free dual-channel reading: who should pick which.',
  },
  {
    slug: 'bionic-reading-alternatives',
    title: 'Free Bionic Reading Alternatives (2026)',
    description:
      'Free alternatives to the Bionic Reading app: converters with no character limit, browser extensions and speed readers with a bionic mode. What the research says too.',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    h1: 'Free Bionic Reading alternatives in 2026',
    label: 'Alternatives',
    crumb: 'Bionic Reading alternatives',
    blurb: 'Bold-prefix reading without a character cap or subscription, plus what the evidence says.',
  },
  {
    slug: 'accelareader-alternatives',
    title: 'AccelaReader Alternatives: Free RSVP Readers (2026)',
    description:
      'AccelaReader alternatives for free RSVP speed reading: tools that add PDF import, audio, saved progress and more reading modes. Compared by job, not hype.',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    h1: 'AccelaReader alternatives: free RSVP readers compared',
    label: 'Alternatives',
    crumb: 'AccelaReader alternatives',
    blurb: 'When paste-and-flash is not enough: RSVP readers with PDFs, audio and resume.',
  },
  {
    slug: 'free-online-speed-reader',
    title: 'Free Online Speed Reader, No Signup',
    description:
      'A free online speed reader that needs no account. Paste text or open a PDF, read with RSVP, Focus or Bionic, and add Audio Sync if you like.',
    datePublished: '2026-08-05',
    dateModified: '2026-10-19',
    h1: 'Free online speed reader (no signup required)',
    label: 'Quick answer',
    crumb: 'Free online speed reader',
    blurb: 'Paste or open a PDF in the browser, RSVP + Audio Sync — every feature free, no signup.',
  },
  {
    slug: 'free-speechify-alternatives',
    title: 'Free Speechify Alternatives (2026)',
    description:
      'Compare free Speechify alternatives: listen-first TTS apps vs a browser speed reader that syncs speech to RSVP. Local PDFs, no subscription.',
    datePublished: '2026-08-05',
    dateModified: '2026-10-19',
    h1: 'Free Speechify alternatives in 2026',
    label: 'Comparisons',
    crumb: 'Free Speechify alternatives',
    blurb: 'Listen-first apps vs dual-channel speed readers — when BriskRead is the better free fit.',
  },
  {
    slug: 'best-online-speed-readers',
    title: 'Best Online Speed Readers in 2026, Compared',
    description:
      'A practical guide to the best online speed reading websites: RSVP vs full-page tools, privacy, PDF support, Audio Sync, and how to choose without hype.',
    datePublished: '2026-08-04',
    dateModified: '2026-10-19',
    h1: 'Best online speed readers in 2026',
    label: 'Comparisons',
    crumb: 'Best online speed readers',
    blurb: 'What to look for, common trade-offs, and where BriskRead fits if you want Audio Sync plus local files.',
  },
  {
    slug: 'how-to-speed-read-online',
    title: 'How to Speed Read Online: A 6-Step Setup',
    description:
      'Step-by-step online speed reading: import text or PDF, choose Flash or Focus, use Audio Sync, set a realistic WPM, and protect comprehension.',
    datePublished: '2026-08-04',
    dateModified: '2026-10-19',
    h1: 'How to speed read online (a setup that holds up)',
    label: 'Practice',
    crumb: 'How to speed read online',
    blurb: 'A practical setup: import, pick a mode, pair audio, and check retention on hard material.',
  },
  {
    slug: 'rsvp-reading-explained',
    title: 'What Is RSVP Reading? A Plain Guide',
    description:
      'RSVP (rapid serial visual presentation) shows words one at a time at a fixed spot. Learn how it works, where the research says it fails, and how to use it.',
    datePublished: '2026-08-04',
    dateModified: '2026-10-19',
    h1: 'What is RSVP reading?',
    label: 'Concepts',
    crumb: 'RSVP reading explained',
    blurb: 'Rapid Serial Visual Presentation explained in plain language — when it helps and when to slow down.',
  },
  {
    slug: 'speed-read-pdf-online',
    title: 'How to Speed Read a PDF Online, Privately',
    description:
      'Speed read PDFs and EPUBs in the browser: upload locally, use RSVP or Focus, OCR for scans, and keep files private. Free PDF speed reading with BriskRead.',
    datePublished: '2026-08-04',
    dateModified: '2026-10-19',
    h1: 'How to speed read a PDF online',
    label: 'Workflows',
    crumb: 'Speed read a PDF online',
    blurb: 'PDF and EPUB workflows that stay private in the browser, plus when OCR is required.',
  },
  {
    slug: 'audio-sync-speed-reading',
    title: 'Speed Reading With Audio: Does It Work?',
    description:
      'Does listening while you read help? What research says about pairing RSVP with speech, and how to set a sustainable pace in a free browser reader.',
    datePublished: '2026-08-04',
    dateModified: '2026-10-19',
    h1: 'Speed reading with audio: does it work?',
    label: 'Research',
    crumb: 'Speed reading with audio',
    blurb: 'Eyes and ears on the same stream: what research says about pairing RSVP with speech, and when it is worth using.',
  },
];

export function getPost(slug: string): Post {
  const post = posts.find((p) => p.slug === slug);
  if (!post) throw new Error(`Unknown blog post slug: ${slug}`);
  return post;
}
