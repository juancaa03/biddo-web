'use client'

import type { ComponentProps } from 'react'
import { track } from '@/lib/analytics'
import { Button } from '../Button'
import { useLeadForm } from './LeadForm'

/** Botón principal ("Pide tu oferta" / "Pide tu memoria"): registra el clic (cta_click) y abre el formulario de solicitud. */
export function CtaButton(props: ComponentProps<typeof Button>) {
  const { open } = useLeadForm()
  return (
    <Button
      {...props}
      onClick={() => {
        track('cta_click')
        open()
      }}
    />
  )
}
