import { toast } from "sonner";

/** There is no real auth; the Sign In and Survivors Only buttons explain why in-world. */
export function announceSignInOffline(): void {
  toast.info("Authentication systems offline.", {
    description: "Survivor ID verification requires a working satellite uplink.",
  });
}

export function announceSurvivorsOnly(): void {
  toast.info("Survivors Only access coming soon.", {
    description: "Elite membership requires 3+ confirmed apocalypse survivals.",
  });
}
