import { Button } from './Button'

/** Barra fija inferior solo en móvil: el CTA siempre a mano. */
export function StickyCta({ cta, priceNote }: { cta: string; priceNote: string }) {
  return (
    <div className="border-line fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 border-t bg-white/90 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <span className="text-muted text-xs leading-tight">{priceNote}</span>
      <Button className="px-6 py-3 text-[15px]">{cta}</Button>
    </div>
  )
}
