// @vitest-environment node
import { afterEach, expect, test, vi } from 'vitest'
import { withinAiLimit } from './ai-limit.server'

// INCR·EXPIRE만 흉내 내는 Redis
function stubRedis() {
  vi.stubEnv('KV_REST_API_URL', 'https://redis.test')
  vi.stubEnv('KV_REST_API_TOKEN', 't')
  const counts = new Map<string, number>()
  const expires: string[][] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init: RequestInit) => {
      const [command, key, seconds] = JSON.parse(init.body as string) as string[]
      if (command === 'EXPIRE') expires.push([key!, seconds!])
      if (command === 'INCR') counts.set(key!, (counts.get(key!) ?? 0) + 1)
      return Response.json({ result: counts.get(key!) ?? 1 })
    }),
  )
  return { counts, expires }
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('IP마다 시간당 30번까지, 막힌 요청은 전체 횟수를 쓰지 않는다', async () => {
  const { counts, expires } = stubRedis()
  for (let i = 0; i < 30; i++) expect(await withinAiLimit('1.2.3.4')).toBe(true)
  expect(await withinAiLimit('1.2.3.4')).toBe(false)
  expect(counts.get('rl:ai:all')).toBe(30)
  expect(expires).toEqual([
    ['rl:ai:1.2.3.4', '3600'],
    ['rl:ai:all', '86400'],
  ])
})

test('IP를 바꿔도(또는 몰라도) 전체는 하루 500번까지', async () => {
  stubRedis()
  for (let i = 0; i < 500; i++) expect(await withinAiLimit(`10.0.${i}`)).toBe(true)
  expect(await withinAiLimit('10.9.9.9')).toBe(false)
  expect(await withinAiLimit()).toBe(false)
})

test('Redis가 오류면 허용하고 로그를 남긴다(저장소 장애가 AI를 멈추지 않게)', async () => {
  stubRedis()
  vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 500 })))
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(await withinAiLimit('1.2.3.4')).toBe(true)
  expect(log).toHaveBeenCalled()
})

test('Redis 설정이 없으면(로컬 개발) 세지 않고 허용한다', async () => {
  vi.stubEnv('KV_REST_API_URL', '')
  vi.stubEnv('UPSTASH_REDIS_REST_URL', '')
  expect(await withinAiLimit('1.2.3.4')).toBe(true)
})
