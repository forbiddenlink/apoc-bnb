/** In-world framing for the simulated booking failure: a raider gang intercepts the transmission. */

export interface RaidReport {
  raider: string
  lootLost: number
  taunt: string
}

const RAIDERS: readonly Omit<RaidReport, 'lootLost'>[] = [
  { raider: 'The Rust Choir', taunt: 'Your booking sang beautifully. Now it sings for us.' },
  { raider: "Mama Kettle's Boys", taunt: 'Mama says thank you for the snacks.' },
  { raider: 'The Cul-de-Sac Kings', taunt: 'This frequency is under HOA jurisdiction.' },
  { raider: 'Gary', taunt: "It's just Gary. Gary took it. Nobody knows why." },
  {
    raider: 'The Spreadsheet Syndicate',
    taunt: 'Your transmission has been reformatted. Permanently.',
  },
]

export const ESCORT_FEE = 5

export function rollRaid(random: () => number = Math.random): RaidReport {
  const pick = RAIDERS[Math.floor(random() * RAIDERS.length)] ?? RAIDERS[0]
  return { ...pick, lootLost: 10 + Math.floor(random() * 90) }
}

export class RaidError extends Error {
  readonly raid: RaidReport

  constructor(message: string, raid: RaidReport) {
    super(message)
    this.name = 'RaidError'
    this.raid = raid
  }
}
