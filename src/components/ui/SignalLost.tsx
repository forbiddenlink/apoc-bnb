'use client'

import { motion } from 'framer-motion'
import { Radiation, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** Error state for a failed bunker fetch, with a retry. */
export function SignalLost({
  onRetry,
  className = '',
}: {
  onRetry: () => void
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="alert"
      className={`text-center py-12 px-4 ${className}`}
    >
      <Radiation className="mx-auto mb-4 h-20 w-20 text-accent" aria-hidden="true" />
      <p className="folio-label font-bold text-accent mb-2">SIGNAL LOST</p>
      <p className="text-body-sm text-muted-foreground">
        Failed to load bunkers. Either your connection dropped or the relay tower got eaten again.
      </p>
      <div className="mt-4 folio-label text-muted-foreground">ERROR CODE: RAD_INTERFERENCE_01</div>
      <Button variant="outline" size="sm" className="mt-6 min-h-11 gap-2" onClick={onRetry}>
        <RotateCw className="h-4 w-4" aria-hidden="true" />
        Re-establish signal
      </Button>
    </motion.div>
  )
}
