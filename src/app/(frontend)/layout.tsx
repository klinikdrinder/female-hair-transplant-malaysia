import React from 'react'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/fraunces/opsz-italic.css'
import '@fontsource-variable/inter/index.css'
import { Footer, Header, MobileBar } from '@/components/chrome'
import { Motion } from '@/components/Motion'
import './styles.css'

// Pages are cached and refreshed automatically whenever content changes in the CMS.
export const revalidate = 3600

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-MY">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <MobileBar />
        <Motion />
      </body>
    </html>
  )
}
