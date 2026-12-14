import assert from 'node:assert/strict'
import { test } from 'node:test'
import marketData from '../netlify/functions/market-data.mjs'

const request = (query, options) => new Request('http://localhost/market-data?' + query, options)

test('allows only GET and validates the market data resource', async () => {
  assert.equal((await marketData(request('', { method: 'POST' }))).status, 405)
  assert.equal((await marketData(request('resource=unknown&query=AAPL'))).status, 400)
  assert.equal((await marketData(request('resource=profile&query=Invalid Ticker'))).status, 400)
})

test('uses the server credential with an encoded search query', async (context) => {
  const previousKey = process.env.FMP_API_KEY
  process.env.FMP_API_KEY = 'test-credential'
  context.after(() => {
    if (previousKey === undefined) delete process.env.FMP_API_KEY
    else process.env.FMP_API_KEY = previousKey
  })
  context.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.hostname, 'financialmodelingprep.com')
    assert.equal(url.pathname, '/api/v3/search')
    assert.equal(url.searchParams.get('query'), 'A & B')
    assert.equal(url.searchParams.get('apikey'), 'test-credential')
    assert.equal(options.redirect, 'error')
    return Response.json([{ symbol: 'AAPL' }])
  })
  const response = await marketData(request('resource=search&query=A%20%26%20B'))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), [{ symbol: 'AAPL' }])
})
