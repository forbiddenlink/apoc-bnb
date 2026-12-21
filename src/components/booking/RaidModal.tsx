'use client'

import { Radio, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/Modal'
import type { RaidReport } from '@/lib/raid'

interface RaidModalProps {
  raid: RaidReport | null
  escortFee: string
  onRetry: () => void
  onClose: () => void
}

export function RaidModal({ raid, escortFee, onRetry, onClose }: RaidModalProps) {
  return (
    <Modal
      isOpen={raid !== null}
      onClose={onClose}
      size="sm"
      tone="folio"
      title="Transmission intercepted"
    >
      {raid && (
        <div className="space-y-5" role="alert">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-8 w-8 shrink-0 text-accent" aria-hidden="true" />
            <p className="folio-label font-bold">Booking signal lost to raiders</p>
          </div>

          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-y border-border py-4 font-mono text-sm">
            <dt className="text-muted-foreground">Raiding party</dt>
            <dd className="font-bold">{raid.raider}</dd>
            <dt className="text-muted-foreground">Loot lost</dt>
            <dd className="font-bold tabular-nums">{raid.lootLost} CAPS (imaginary)</dd>
            <dt className="text-muted-foreground">Last words</dt>
            <dd className="italic">&ldquo;{raid.taunt}&rdquo;</dd>
          </dl>

          <p className="text-sm text-muted-foreground">
            Your reservation was not created. The &ldquo;days since last incident&rdquo; board has
            been reset, as is tradition.
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1 rounded-none" onClick={onRetry}>
              <Radio className="mr-2 h-4 w-4" aria-hidden="true" />
              Retry with escort (+{escortFee})
            </Button>
            <Button variant="outline" className="flex-1 rounded-none" onClick={onClose}>
              Lie low for now
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
