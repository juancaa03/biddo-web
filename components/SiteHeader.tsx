import { CtaButton } from './lead/CtaButton'

/** Navbar siempre visible: translúcida con desenfoque para no molestar al hacer scroll. */
export function SiteHeader({ cta }: { cta: string }) {
  return (
    <header className="border-line/60 sticky top-0 z-30 border-b bg-white/70 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:h-16 md:px-8">
        <span className="text-xl font-semibold tracking-[-0.04em]">biddo</span>
        <CtaButton className="px-5 py-2.5 text-sm">{cta}</CtaButton>
      </div>
    </header>
  )
}
