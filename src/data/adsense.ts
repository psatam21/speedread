// AdSense publisher ID is public (it ships in every ad tag), so it lives in git.
// PUBLIC_ADSENSE_CLIENT_ID in the environment still overrides it if ever needed.
export const ADSENSE_CLIENT: string =
  (import.meta.env.PUBLIC_ADSENSE_CLIENT_ID as string | undefined) || 'ca-pub-1868345401887418';
