'use client'

/** Layout өөрөө ачаалагдахгүй үеийн (жишээ нь DB унасан) сүүлчийн хуудас: CSS-ээс хамаарахгүй. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="mn">
      <body
        style={{
          display: 'grid',
          minHeight: '100dvh',
          margin: 0,
          padding: 24,
          placeContent: 'center',
          background: '#0b0c0e',
          color: '#f3f4f6',
          font: '16px/1.5 system-ui, sans-serif',
        }}
      >
        <title>Алдаа гарлаа</title>
        <h1 style={{ margin: 0, fontSize: 32, lineHeight: 1.15 }}>Сайт түр ажиллахгүй байна</h1>
        <p style={{ maxWidth: 440, color: '#a5acb8' }}>
          Хэдэн минутын дараа дахин оролдоно уу. Төлбөр төлсөн бол захиалга тань хадгалагдсан.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            justifySelf: 'start',
            minHeight: 48,
            padding: '0 24px',
            border: 0,
            borderRadius: 10,
            background: '#c6ff3d',
            color: '#0b0c0e',
            font: 'inherit',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Дахин оролдох
        </button>
      </body>
    </html>
  )
}
