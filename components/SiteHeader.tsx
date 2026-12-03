import { Button } from './Button'

export function SiteHeader({ cta }: { cta: string }) {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-8 md:py-6">
      <span className="text-xl font-semibold tracking-[-0.04em]">biddo</span>
      {/* En móvil el CTA vive en la barra fija inferior. */}
      <div className="hidden md:block">
        <Button className="px-5 py-2.5 text-sm">{cta}</Button>
      </div>
    </header>
  )
}
