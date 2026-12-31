import './style.css'

const title = 'Aldi Satria — Video Editor & Videographer'
const description = 'Company profiles, campaigns, fashion, music videos, documentaries, travel, events and weddings by Aldi Satria, a video editor, videographer and colorist based in Bandar Lampung, Indonesia.'
export const metadata = {
  title, description,
  openGraph: { title, description, type:'website', locale:'en_US' },
}

export default function Layout({children}) {
  return <html lang="en"><head>
    <link rel="preload" href="/fonts/anton.woff" as="font" type="font/woff" crossOrigin="anonymous" />
  </head><body>{children}</body></html>
}
