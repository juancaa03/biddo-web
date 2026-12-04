import { common } from '@/content/common'
import { formatCierre, openOutreach } from '@/lib/outreach'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** Franja discreta sobre el hero para quien llega con `?c=<slug>` válido y licitación abierta. */
export async function OutreachStrip({ searchParams }: { searchParams: SearchParams }) {
  const { c } = await searchParams
  const entry = openOutreach(c)
  if (!entry) return null
  const { outreach } = common
  return (
    <p className="border-line bg-paper text-muted border-b px-4 py-2.5 text-center text-sm leading-snug">
      {outreach.for} <span className="text-ink font-medium">{entry.empresa}</span> ·{' '}
      {entry.licitacion} ({entry.organo}) {outreach.closes} {formatCierre(entry)}.
    </p>
  )
}
