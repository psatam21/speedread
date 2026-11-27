// ads.txt is generated from PUBLIC_ADSENSE_CLIENT_ID so it can never drift from the ad tag.
// Until the AdSense ID is set, it serves a comment only (a placeholder pub ID would be invalid).
import type { APIRoute } from 'astro';
import { ADSENSE_CLIENT } from '../data/adsense';

export const prerender = true;

export const GET: APIRoute = () => {
  const client = ADSENSE_CLIENT;
  const pub = client.replace(/^ca-/, '');
  const body = /^pub-\d{10,20}$/.test(pub)
    ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`
    : '# AdSense not configured yet: set PUBLIC_ADSENSE_CLIENT_ID (ca-pub-...) and redeploy.\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
