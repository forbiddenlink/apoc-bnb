export type AchievementId =
  | 'code-breaker'
  | 'hacker'
  | 'small-talk'
  | 'raided'
  | 'booked'
  | 'shopper'

export interface Achievement {
  id: AchievementId
  title: string
  description: string
  /** Shown while locked, so the list hints without spoiling. */
  hint: string
}

export const ACHIEVEMENTS: readonly Achievement[] = [
  {
    id: 'booked',
    title: 'Reservation Holder',
    description: 'Secured a bunker. Checkout is at dawn, if there is one.',
    hint: 'Complete a booking.',
  },
  {
    id: 'raided',
    title: 'Survived a Raid',
    description: 'Lost loot to raiders and lived to resubmit.',
    hint: 'Some transmissions never arrive.',
  },
  {
    id: 'shopper',
    title: 'Comparison Shopper',
    description: 'Put three bunkers side by side. Very responsible.',
    hint: 'Compare your options. All of them.',
  },
  {
    id: 'small-talk',
    title: 'Small Talk',
    description: 'Opened a channel to the bunker concierge.',
    hint: 'Someone is always listening.',
  },
  {
    id: 'hacker',
    title: 'Mainframe Intruder',
    description: 'Cracked the incident archive terminal.',
    hint: 'Not every page is in the menu.',
  },
  {
    id: 'code-breaker',
    title: 'Code Breaker',
    description: 'Entered the ancient code. Up, up, and so on.',
    hint: 'Old consoles remember a certain sequence.',
  },
]
