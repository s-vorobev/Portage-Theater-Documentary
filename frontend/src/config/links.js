// External destinations, kept together so they're easy to find and update.

export const DONATE_URL = 'https://gofund.me/a7746a6de'

export const GOOGLE_PRIVACY_URL = 'https://policies.google.com/privacy'
export const GOOGLE_TERMS_URL = 'https://policies.google.com/terms'

export function openInNewTab(url) {
  window.open(url, '_blank', 'noopener,noreferrer')
}
