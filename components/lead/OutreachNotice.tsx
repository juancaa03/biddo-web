'use client'

import { useEffect } from 'react'
import { track } from '@/lib/analytics'
import { Button } from '../Button'
import { useLeadForm, type Notice } from './LeadForm'

/**
 * Aviso de la franja de outreach cuando la licitación cierra pronto o ya cerró: lo muestra con un
 * botón y deja a todos los CTA de la página ofreciendo el aviso de la siguiente licitación.
 */
export function OutreachNotice({ notice }: { notice: Notice }) {
  const { open, setNotice } = useLeadForm()
  useEffect(() => {
    setNotice(notice)
    return () => setNotice(null)
  }, [notice, setNotice])
  // Sin `cta` (canal «recurrentes»): solo fija el modo de contacto del formulario, sin nada visible.
  if (!notice.cta) return null
  return (
    <>
      <span className="mt-1 block">{notice.message}</span>
      <Button
        variant="solid"
        className="mt-2 px-4 py-2 text-sm"
        onClick={() => {
          track('cta_click')
          open()
        }}
      >
        {notice.cta}
      </Button>
    </>
  )
}
