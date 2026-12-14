// Only accept the small, explicitly consented first-touch payload from the public site.
// In particular, never forward raw query strings, click IDs, IPs, or referring paths.
export const formOrigins = new Set([
  'https://yesmaistro.com',
  'https://www.yesmaistro.com',
  'https://maistro-connected.patrick-shan-1947.chatgpt.site',
  'https://maistro-contact.patrick-shan-1947.chatgpt.site',
])

export function formPage(request: Request, source: string): string {
  const origin = request.headers.get('origin') || ''
  if (!formOrigins.has(origin) && origin !== new URL(request.url).origin) return ''
  const route = source === 'demo-modal' ? 'demo' : source === 'say-hi' ? 'say-hi' : ''
  if (origin === 'https://maistro-contact.patrick-shan-1947.chatgpt.site' || !route) return origin + '/'
  return origin + '/?page=' + route
}

const tagNames = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'] as const
const networks = new Set(['Google Ads','Microsoft Ads','TikTok Ads','Meta'])
const maxAge = 180 * 86400000
function cleanTag(value: unknown) {
  if (typeof value !== 'string') return ''
  const text = value.trim().replace(/ +/g, ' ')
  if (text.length > 80 || !/^[\p{L}\p{N}][\p{L}\p{N} ._+~-]*$/u.test(text)) return ''
  if (/\d{10,}|(?:^| )[a-f0-9-]{24,}(?: |$)/i.test(text)) return ''
  return text
}

function referringHost(raw: unknown) {
  if (typeof raw !== 'string' || raw.length > 200) return ''
  const host = raw.toLowerCase()
  if (!/^(?:[a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,63}$/.test(host)) return ''
  if (/(^|\.)yesmaistro\.(com|ai)$/.test(host) || formOrigins.has('https://' + host)) return ''
  return host
}

export function readTraffic(raw: unknown, request: Request) {
  if (!raw || typeof raw !== 'object') return undefined
  const a = raw as Record<string, unknown>
  if (a.measurement !== true || a.version !== 'traffic-v2' || typeof a.at !== 'number'
    || !Number.isSafeInteger(a.at) || Date.now() - a.at >= maxAge || a.at > Date.now() + 300000) return undefined
  if (typeof a.landing !== 'string' || !/^[a-z][a-z0-9-]{0,49}$/.test(a.landing)) return undefined
  const utm: Record<string,string> = {}
  for (const key of tagNames) {
    const value = cleanTag(a[key])
    if (value) utm[key] = value
  }
  const country = request.headers.get('x-vercel-ip-country') || ''
  const host = referringHost(a.host)
  return {
    utm,
    referrer: host,
    attribution: {
      version: 'traffic-v2',
      measuredAt: new Date(a.at).toISOString(),
      landing: a.landing,
      country: /^[A-Z]{2}$/.test(country) && country !== 'XX' ? country : '',
      network: typeof a.network === 'string' && networks.has(a.network) ? a.network : '',
    },
  }
}
