import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Research Desk'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: '#101C2C', color: '#F5F6F3' }}>
        <div style={{ fontSize: 30, color: '#C5A46D' }}>Research Desk</div>
        <div style={{ fontSize: 68, marginTop: 24, lineHeight: 1.1 }}>Investment research and financial intelligence</div>
      </div>
    ),
    size,
  )
}
