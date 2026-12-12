'use client'

import type { ComponentProps } from 'react'
import { track } from '@/lib/analytics'
import { Button } from '../Button'
import { useLeadForm } from './LeadForm'

/**
 * Botón principal («Pide tu oferta»): registra el clic (cta_click) y abre el formulario. En una página
 * de outreach cuya licitación cierra pronto (o ya cerró) pasa a ofrecer el aviso de la siguiente.
 */
export function CtaButton({ children, ...props }: ComponentProps<typeof Button>) {
  const { open, notice } = useLeadForm()
  return (
    <Button
      {...props}
      onClick={() => {
        track('cta_click')
        open()
      }}
    >
      {notice ? notice.cta : children}
    </Button>
  )
}
