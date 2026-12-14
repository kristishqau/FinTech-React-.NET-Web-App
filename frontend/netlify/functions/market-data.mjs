const provider = 'https://financialmodelingprep.com'
const routes = new Map([
  ['profile', ['profile', {}]],
  ['key-metrics-ttm', ['key-metrics-ttm', { limit: '40' }]],
  ['income-statement', ['income-statement', { limit: '50' }]],
  ['balance-sheet-statement', ['balance-sheet-statement', { limit: '20' }]],
  ['cash-flow-statement', ['cash-flow-statement', { limit: '100' }]],
  ['sec_filings', ['sec_filings', { type: '10-k', page: '0' }]],
  ['stock-dividend', ['historical-price-full/stock_dividend', {}]],
])

export const config = { rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip'] } }

export default async function marketData(request) {
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { Allow: 'GET' } })
  }
  const params = new URL(request.url).searchParams
  const resource = params.get('resource')
  const query = (params.get('query') ?? '').trim()
  const url = new URL('/api/v3/', provider)

  if (resource === 'search') {
    if (query.length === 0 || query.length > 80 || /[\x00-\x1f\x7f]/.test(query)) {
      return Response.json({ error: 'Invalid search query.' }, { status: 400 })
    }
    url.pathname += 'search'
    url.search = new URLSearchParams({ query, limit: '10', exchange: 'NASDAQ' }).toString()
  } else {
    const route = routes.get(resource)
    if (!route || !/^[A-Za-z0-9][A-Za-z0-9.-]{0,19}$/.test(query)) {
      return Response.json({ error: 'Unknown resource or invalid ticker.' }, { status: 400 })
    }
    const [path, options] = route
    url.pathname += path + '/' + query.toUpperCase()
    url.search = new URLSearchParams(options).toString()
  }

  const key = process.env.FMP_API_KEY
  if (!key) {
    return Response.json({ error: 'Market data is not configured.' }, { status: 503 })
  }
  url.searchParams.set('apikey', key)
  try {
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error('Upstream request failed')
    const data = await response.json()
    if (!data || typeof data !== 'object' || 'Error Message' in data || 'error' in data) {
      throw new Error('Upstream returned an error')
    }
    return Response.json(data, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } })
  } catch {
    return Response.json({ error: 'Market data is temporarily unavailable.' }, { status: 502 })
  }
}
