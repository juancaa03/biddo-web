import { common } from '@/content/common'
import { formatCierre, outreachFor } from '@/lib/outreach'
import { OutreachNotice } from './lead/OutreachNotice'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/**
 * Franja discreta sobre el hero para quien llega con `?c=<slug>` válido. Abierta (≥ 8 días hábiles
 * hasta el cierre): fecha de cierre. Cierra pronto o ya cerró: aviso y botón para pedir que le
 * avisemos de la siguiente licitación (los CTA de la página pasan a hacer lo mismo). Canal
 * «recurrentes» (`r-…`): «Per a [Empresa] · la vostra propera licitació», sin cierre ni caducidad;
 * el formulario pide solo el contacto.
 */
export async function OutreachStrip({ searchParams }: { searchParams: SearchParams }) {
  const { c } = await searchParams
  const found = outreachFor(c)
  if (!found) return null
  const { outreach } = common
  if (found.state === 'recurrent') {
    const { recurrent } = outreach
    return (
      <div className="border-line bg-paper text-muted border-b px-4 py-2.5 text-center text-sm leading-snug">
        {recurrent.for}{' '}
        <span className="text-ink font-medium">{found.entry.empresa}</span> ·{' '}
        {recurrent.text}
        <OutreachNotice
          notice={{
            message: recurrent.message,
            submit: recurrent.submit,
            success: recurrent.success,
          }}
        />
      </div>
    )
  }
  const { entry, state } = found
  return (
    <div className="border-line bg-paper text-muted border-b px-4 py-2.5 text-center text-sm leading-snug">
      {outreach.for} <span className="text-ink font-medium">{entry.empresa}</span> ·{' '}
      {entry.licitacion} ({entry.organo})
      {state === 'closed' ? '.' : ` ${outreach.closes} ${formatCierre(entry)}.`}
      {state !== 'open' && (
        <OutreachNotice
          notice={{
            message: state === 'late' ? outreach.late : outreach.closed,
            cta: outreach.cta,
          }}
        />
      )}
    </div>
  )
}
