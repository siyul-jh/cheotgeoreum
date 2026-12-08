import { hasRedis, withinLimit } from './redis.server'

// AI 함수는 로그인 없이 열려 있어 횟수로 API 키 한도를 지킨다
// [빈 칸 채우기] 한 번이 요청 2개까지라 IP당 30은 누름 15번쯤
const PER_IP_PER_HOUR = 30
// ponytail: IP 하나가 하루 720번까지라 혼자서도 전체 상한을 채울 수 있다(비용은 막히고 그날 AI만 멈춘다). 문제가 되면 IP별 일일 상한 추가
const TOTAL_PER_DAY = 500

// ponytail: Redis가 없거나 오류면 제한 없이 허용한다(저장소 장애로 AI가 통째로 멈춘 적이 있다). 그동안은 비용 방어가 없으니 [ai-limit] 로그를 본다
export async function withinAiLimit(ip?: string): Promise<boolean> {
  if (!hasRedis()) {
    if (process.env.VERCEL) console.error('[ai-limit] Redis 설정이 없어 AI 횟수를 제한하지 못한다')
    return true
  }
  try {
    // IP를 먼저 본다: 막힌 IP의 요청이 전체 횟수를 쓰지 않게
    if (ip && !(await withinLimit(`ai:${ip}`, PER_IP_PER_HOUR))) return false
    return await withinLimit('ai:all', TOTAL_PER_DAY, 60 * 60 * 24)
  } catch (error) {
    console.error('[ai-limit]', error instanceof Error ? error.message : error)
    return true
  }
}
