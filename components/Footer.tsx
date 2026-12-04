import Link from 'next/link'
import type { LandingContent } from '@/content/types'
import { site } from '@/content/site'
import { Logo } from './Logo'

const link =
  'text-muted hover:text-ink underline-offset-4 transition-colors hover:underline'

/** Pie: tagline y enlaces legales + contacto. */
export function Footer({ footer }: { footer: LandingContent['footer'] }) {
  return (
    <footer className="border-line border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex flex-col gap-3">
          <Logo height={24} className="block w-fit" />
          <p className="text-muted text-sm">{footer.tagline}</p>
        </div>
        <nav aria-label="Legal y contacto">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li>
              <Link href="/aviso-legal" className={link}>
                {footer.links.legal}
              </Link>
            </li>
            <li>
              <Link href="/privacidad" className={link}>
                {footer.links.privacy}
              </Link>
            </li>
            <li>
              <a href={`mailto:${site.contactEmail}`} className={link}>
                {footer.links.contact}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
