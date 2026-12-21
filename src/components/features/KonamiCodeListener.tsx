"use client";

import { useState } from "react";
import { useKonamiCode } from "@/lib/hooks/useKonamiCode";
import { SecretTerminal } from "@/components/features/SecretTerminal";
import { useAchievement } from "@/lib/hooks/useAchievement";

export function KonamiCodeListener() {
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const unlock = useAchievement();

  useKonamiCode(() => {
    setIsTerminalOpen(true);
    unlock("code-breaker");
  });

  return (
    <SecretTerminal
      isOpen={isTerminalOpen}
      onClose={() => setIsTerminalOpen(false)}
    />
  );
}
