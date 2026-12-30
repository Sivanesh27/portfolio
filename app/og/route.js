import { ImageResponse } from 'next/og'

export const runtime = 'edge'

// 1200x630 share image: /og?title=...&tag=...&sub=...
export function GET(req) {
  const { searchParams } = new URL(req.url)
  const title = (searchParams.get('title') || 'Sivaneshakumar KS').slice(0, 110)
  const tag = (searchParams.get('tag') || 'Portfolio').slice(0, 40)
  const sub = (searchParams.get('sub') || '').slice(0, 140)
  const size = title.length > 70 ? 54 : title.length > 40 ? 64 : 76
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', background: 'linear-gradient(135deg, #0B0F19 0%, #1E1B4B 55%, #0F3B3A 100%)', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', padding: '8px 18px', borderRadius: 999, background: 'rgba(129,140,248,0.18)', border: '1px solid rgba(129,140,248,0.45)', color: '#C7D2FE', fontSize: 24, letterSpacing: 3, textTransform: 'uppercase' }}>{tag}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1.5 }}>{title}</div>
          {sub && <div style={{ fontSize: 28, color: '#A5B4FC', lineHeight: 1.35 }}>{sub}</div>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #6366F1, #14B8A6)', fontSize: 24, fontWeight: 800 }}>KS</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>Sivaneshakumar KS</div>
              <div style={{ fontSize: 20, color: '#94A3B8' }}>Biomedical AI · Full-Stack</div>
            </div>
          </div>
          <div style={{ fontSize: 22, color: '#94A3B8' }}>sivaneshakumar.in</div>
        </div>
        <div style={{ position: 'absolute', right: -120, top: -120, width: 420, height: 420, borderRadius: 999, background: 'radial-gradient(circle, rgba(45,212,191,0.35), transparent 70%)', display: 'flex' }} />
      </div>
    ),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, immutable' } },
  )
}
