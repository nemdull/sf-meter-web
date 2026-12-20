import { describe, expect, it } from 'vitest'

// public/mirai/index.html（「その未来、もう来た？」）は、ビルドでそのまま /mirai/ に出る 1 枚のページ。
// 中身の決まり（外へ通信しない・全部の行に出典・年順）を、文字列のまま確かめる。
import html from '../../../public/mirai/index.html?raw'

const CSP =
  "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"

describe('その未来、もう来た？', () => {
  it('厳しい CSP を持ち、外のファイルを読み込まない', () => {
    expect(html).toContain(`http-equiv="Content-Security-Policy" content="${CSP}"`)
    // script・link・img・iframe・form などで外の URL を読み込まない（出典は押したときに開くリンクだけ）
    expect(html).not.toMatch(/<(script|link|img|iframe|source|video|audio|embed|object)\b[^>]*\b(src|href)="https?:/i)
    expect(html).not.toMatch(/<form\b/i)
    expect(html).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|document\.cookie/)
  })

  it('出典のリンクは Wikipedia だけ', () => {
    const urls = [...html.matchAll(/'(https?:\/\/[^']+)'/g)].map((m) => m[1])
    expect(urls.length).toBeGreaterThan(0)
    for (const u of urls) expect(u).toMatch(/^https:\/\/(ja|en)\.wikipedia\.org\/wiki\//)
  })

  it('14 本が年順で、どの行にも出典がある', () => {
    const srcKeys = new Set([...html.matchAll(/^\s{4}(\w+): \['[^']+', 'https:/gm)].map((m) => m[1]))
    const flights = [...html.matchAll(/\{ id: '(\w+)', year: (\d+),[\s\S]*?src: \[([^\]]*)\] \}/g)]
    expect(flights).toHaveLength(14)
    const years = flights.map((f) => Number(f[2]))
    expect(years).toEqual([...years].sort((a, b) => a - b))
    for (const f of flights) {
      const keys = [...f[3].matchAll(/'(\w+)'/g)].map((m) => m[1])
      expect(keys.length, f[1]).toBeGreaterThan(0)
      for (const k of keys) expect(srcKeys.has(k), `${f[1]} → ${k}`).toBe(true)
    }
  })

  it('SF Meter へは同じサイトの中で戻る', () => {
    expect(html).toContain('<a href="../">SF Meter</a>')
  })
})
