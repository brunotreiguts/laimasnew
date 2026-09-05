import { headers as getHeaders } from 'next/headers.js'
import Image from 'next/image'
import { getPayload } from 'payload'
import React from 'react'
import { fileURLToPath } from 'url'

import config from '@/payload.config'
import { getMessages } from '@/i18n/getMessages'
import { TopUtilityBar } from '@/components/TopUtilityBar'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import './styles.css'

export default async function HomePage() {
  const headers = await getHeaders()
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const { user } = await payload.auth({ headers })

  const fileURL = `vscode://file/${fileURLToPath(import.meta.url)}`

  return (
    <div className="home">
      <div className="content">
        <picture>
          <source srcSet="https://raw.githubusercontent.com/payloadcms/payload/3.x/packages/ui/src/assets/payload-favicon.svg" />
          <Image
            alt="Payload Logo"
            height={65}
            src="https://raw.githubusercontent.com/payloadcms/payload/3.x/packages/ui/src/assets/payload-favicon.svg"
            width={65}
          />
        </picture>
        {!user && <h1>Welcome to your new project.</h1>}
        {user && <h1>Welcome back, {user.email}</h1>}
        {/* Tailwind token verification test */}
        <div className="bg-pine-800 text-linen-50 font-serif shadow-soft p-4 rounded-lg mt-8 max-w-md">
          <h2 className="text-2xl font-serif mb-2">Token Test</h2>
          <p className="font-sans text-sm">This div uses: bg-pine-800, text-linen-50, font-serif, shadow-soft, p-4, rounded-lg</p>
        </div>
        {/* End verification test */}
        {/* Task 15 layout components render verification test */}
        <div className="mt-8">
          <TopUtilityBar
            phone="+371 20 000 000"
            email="info@laimas.lv"
            hoursLabel="P.-Pt. 9:00-18:00"
            locationLabel="Rīga, Latvija"
          />
          <Nav
            locale="lv"
            logoLabel="LAIMAS"
            navLabels={{ home: 'Sākums', about: 'Par centru', services: 'Pakalpojumi', contact: 'Kontakti' }}
            messages={getMessages('lv')}
          />
          <Footer
            locale="lv"
            logoLabel="LAIMAS"
            navLabels={{ home: 'Sākums', about: 'Par centru', services: 'Pakalpojumi', contact: 'Kontakti' }}
            phone="+371 20 000 000"
            email="info@laimas.lv"
            address="Rīga, Latvija"
            messages={getMessages('lv')}
          />
        </div>
        {/* End layout components verification test */}
        <div className="links">
          <a
            className="admin"
            href={payloadConfig.routes.admin}
            rel="noopener noreferrer"
            target="_blank"
          >
            Go to admin panel
          </a>
          <a
            className="docs"
            href="https://payloadcms.com/docs"
            rel="noopener noreferrer"
            target="_blank"
          >
            Documentation
          </a>
        </div>
      </div>
      <div className="footer">
        <p>Update this page by editing</p>
        <a className="codeLink" href={fileURL}>
          <code>app/(frontend)/page.tsx</code>
        </a>
      </div>
    </div>
  )
}
