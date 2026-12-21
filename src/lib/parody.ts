/**
 * Airbnb-parody copy and the small deterministic rules that pick from it.
 * Every pick is seeded (review id, confirmation number, date) so server and
 * client render the same joke and nothing flickers on hydration.
 */

/** Stable, non-cryptographic string hash (djb2). */
export function seedHash(seed: string): number {
  let hash = 5381
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) + hash + seed.charCodeAt(i)) >>> 0
  }
  return hash
}

function pick<T>(items: readonly T[], seed: string): T {
  return items[seedHash(seed) % items.length]
}

// ---------------------------------------------------------------------------
// Fees
// ---------------------------------------------------------------------------

/** Fee lines that cost nothing but still have to be disclosed. */
export const WAIVED_FEES: readonly { label: string; note: string }[] = [
  { label: 'Mutant Deterrence Surcharge', note: 'Waived. The mutants unionized.' },
  { label: 'Oxygen (optional, recommended)', note: 'Included. Refills extra.' },
  { label: 'Rad Scrubbing Fee', note: 'Waived if you glow less than the lamp.' },
  { label: 'Exit Fee', note: 'To be determined. Nobody has checked out.' },
]

/** CAPS charged per extra look at the cost breakdown. The first look is free. */
export const DISCLOSURE_FEE_PER_LOOK = 1
export const DISCLOSURE_FEE_CAP = 9

/** Fee for reading the fees: free on the first look, 1 CAPS per look after, capped. */
export function disclosureFee(looks: number): number {
  const paidLooks = Math.max(0, Math.floor(looks) - 1)
  return Math.min(paidLooks * DISCLOSURE_FEE_PER_LOOK, DISCLOSURE_FEE_CAP)
}

/** Each level of "No hidden fees*" fine print, revealed one click at a time. */
export const FINE_PRINT: readonly string[] = [
  '* Fees are not hidden. They are sheltering in place.',
  '** Sheltering fees may emerge after dark, after the airlock seals, or after you read this.',
  '*** Reading this footnote counts as reading the fees. See Fee for Reading the Fees.',
  '**** This footnote was raided. Its remaining contents are now owned by the Spreadsheet Syndicate.',
]

// ---------------------------------------------------------------------------
// Host replies to reviews
// ---------------------------------------------------------------------------

const REPLIES_GLOWING: readonly string[] = [
  'Thank you for staying with us. Please return the second towel. We counted.',
  'So glad you survived! Your deposit is being held for emotional reasons.',
  'Five stars from a verified survivor. We have framed it next to the other one.',
  'Come back anytime. Please knock the agreed number of times. You know the number.',
]

const REPLIES_DEFENSIVE: readonly string[] = [
  'The scratching was the HVAC. We have spoken to the HVAC. It will not happen again.',
  "Respectfully, the listing said 'mostly' radiation-free. Mostly is a promise we kept.",
  'We have reviewed the footage and you are also not who you say you are.',
  'The voices are a premium amenity on most listings. You got them for free.',
  "We are sorry the airlock 'judged' you. It is calibrated. You may want to reflect on that.",
]

/** A host reply for a review: smug for 4 to 5 stars, defensive for anything lower. */
export function hostReply(reviewId: string, rating: number): string {
  return pick(rating >= 4 ? REPLIES_GLOWING : REPLIES_DEFENSIVE, reviewId)
}

// ---------------------------------------------------------------------------
// Door codes
// ---------------------------------------------------------------------------

const DOOR_CODE_RIDDLES: readonly string[] = [
  'Knock twice. Wait. Knock never.',
  'The code is the number of fingers the host has. Count before you guess.',
  "Say the password. The password is not 'password'. It used to be.",
  'Hum the jingle from the old cereal ads. The door remembers. The door was a fan.',
  'There is no code. The door opens for people it likes.',
]

/** Door access instructions for a booking, seeded by its confirmation number. */
export function doorCode(confirmationNumber: string): { digits: string; riddle: string } {
  const hash = seedHash(confirmationNumber)
  const digits = String(hash % 10000).padStart(4, '0')
  return { digits, riddle: pick(DOOR_CODE_RIDDLES, confirmationNumber) }
}

// ---------------------------------------------------------------------------
// Fallout forecast
// ---------------------------------------------------------------------------

export interface FalloutForecast {
  label: string
  advice: string
  /** Percent change applied to the mood of nightly prices, for display only. */
  priceMood: number
  nuclearWinter: boolean
}

const FORECASTS: readonly Omit<FalloutForecast, 'nuclearWinter'>[] = [
  {
    label: 'Light ash, clearing by noon',
    advice: 'Good day to air out the lead blankets.',
    priceMood: -5,
  },
  { label: 'Scattered glow', advice: 'Wear the hat. Not that hat. The lead one.', priceMood: 0 },
  {
    label: 'High ash, gusty',
    advice: 'Bunker prices up. Hosts are smiling. Nobody knows why.',
    priceMood: 12,
  },
  { label: 'Acid drizzle', advice: 'Umbrellas dissolve. Bring two.', priceMood: 8 },
  {
    label: 'Suspiciously clear',
    advice: 'Stay inside. Clear skies are how they get you.',
    priceMood: 20,
  },
]

const NUCLEAR_WINTER: Omit<FalloutForecast, 'nuclearWinter'> = {
  label: 'Nuclear Winter',
  advice: 'Ash falling like snow. Do not catch it on your tongue. Seasonal rates apply.',
  priceMood: 25,
}

/** Today's forecast. December is always Nuclear Winter. */
export function falloutForecast(date: Date): FalloutForecast {
  if (date.getMonth() === 11) return { ...NUCLEAR_WINTER, nuclearWinter: true }
  const day = date.toISOString().slice(0, 10)
  return { ...pick(FORECASTS, day), nuclearWinter: false }
}
