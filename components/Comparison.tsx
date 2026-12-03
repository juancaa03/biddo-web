import type { LandingContent } from '@/content/types'
import { Headline } from './Headline'
import { HEADLINE, Section } from './Section'

type Props = { content: LandingContent['comparison'] }

/**
 * Comparativa: tabla en escritorio; en móvil, una tarjeta por opción (biddo, la primera
 * en cuanto a énfasis: borde en tinta). Categorías genéricas, sin marcas.
 */
export function Comparison({ content }: Props) {
  const last = content.columns.length - 1
  return (
    <Section id="comparativa">
      <Headline value={content.headline} stacked className={HEADLINE} />

      {/* Escritorio */}
      <div className="mt-16 hidden md:block">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <td />
              {content.columns.map((col, c) => (
                <th
                  key={col}
                  scope="col"
                  className={`px-5 pt-5 pb-4 text-lg font-medium tracking-[-0.02em] ${c === last ? 'border-ink rounded-t-2xl border-x border-t' : ''}`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {content.rows.map((row, r) => (
              <tr key={row.label}>
                <th
                  scope="row"
                  className="border-line text-muted border-t py-5 pr-4 font-mono text-[11px] font-normal tracking-[.08em] uppercase"
                >
                  {row.label}
                </th>
                {row.cells.map((cell, c) => (
                  <td
                    key={c}
                    className={`border-t px-5 py-5 text-lg leading-snug ${c === last ? `border-line border-x-ink font-medium ${r === content.rows.length - 1 ? 'border-b-ink rounded-b-2xl border-b' : ''}` : 'border-line text-muted'}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Móvil */}
      <div className="mt-12 space-y-4 md:hidden">
        {content.columns.map((col, c) => (
          <article
            key={col}
            className={`rounded-2xl border p-5 ${c === last ? 'border-ink' : 'border-line'}`}
          >
            <h3 className="text-xl font-medium tracking-[-0.02em]">{col}</h3>
            <dl className="mt-4 space-y-3">
              {content.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4"
                >
                  <dt className="text-muted font-mono text-[10.5px] tracking-[.08em] uppercase">
                    {row.label}
                  </dt>
                  <dd
                    className={`text-right text-base ${c === last ? 'font-medium' : 'text-muted'}`}
                  >
                    {row.cells[c]}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </Section>
  )
}
