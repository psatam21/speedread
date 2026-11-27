// AdSense publisher ID is public (it ships in every ad tag), so it lives in git.
// PUBLIC_ADSENSE_CLIENT_ID in the environment still overrides it if ever needed.
export const ADSENSE_CLIENT: string =
  (import.meta.env.PUBLIC_ADSENSE_CLIENT_ID as string | undefined) || 'ca-pub-1868345401887418';

// Manual display units (AdSense → Ads → By ad unit). Env vars still override.
// BOTTOM reuses MID so pages stay at one or two ads.
export const ADSENSE_SLOTS: Record<'TOP' | 'MID' | 'BOTTOM', string> = {
  TOP: (import.meta.env.PUBLIC_ADSENSE_SLOT_TOP as string | undefined) || '9516852113',
  MID: (import.meta.env.PUBLIC_ADSENSE_SLOT_MID as string | undefined) || '1133743876',
  BOTTOM: (import.meta.env.PUBLIC_ADSENSE_SLOT_BOTTOM as string | undefined) || '1133743876',
};
