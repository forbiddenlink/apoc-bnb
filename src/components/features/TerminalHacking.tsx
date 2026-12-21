"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAchievement } from "@/lib/hooks/useAchievement";
import { getRandomLogs, getRandomIncidentLogs, type ClassifiedEntry, type ClassifiedIncidentLog } from "@/lib/data/terminal-logs";

// Generate random words for password guessing
const WORD_LIST = [
  "POWER", "VAULT", "WORLD", "CHAOS", "BLOOD", "DEATH", "STORM",
  "FLAME", "GHOST", "EARTH", "METAL", "LIGHT", "NIGHT", "SPACE",
  "WATER", "FORCE", "SOLAR", "RADIO", "LASER", "BEAST", "CLONE",
  "ROBOT", "CYBER", "NEXUS", "OMEGA", "ALPHA", "DELTA", "GAMMA",
  "TOXIC", "VIRAL", "ZONES", "CRASH", "PULSE", "SHOCK", "BLAST"
];

const BRACKETS = ["<>", "[]", "{}", "()"];

interface TerminalWord {
  word: string;
  isBracket: boolean;
  isPassword: boolean;
  id: string;
}

export function TerminalHacking() {
  const unlock = useAchievement();
  const router = useRouter();
  const [, setAttempts] = useState(4);
  const [isHacked, setIsHacked] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [words, setWords] = useState<TerminalWord[]>([]);
  const [logs, setLogs] = useState<ClassifiedEntry[]>([]);
  const [incidentLogs, setIncidentLogs] = useState<ClassifiedIncidentLog[]>([]);
  const [bootComplete, setBootComplete] = useState(false);

  const initializeGame = useCallback(() => {
    // Generate password
    const passwordWord = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];

    // Generate word bank (15 words + password + 5 bracket sequences)
    const wordBank: TerminalWord[] = [];

    // Add password
    wordBank.push({
      word: passwordWord,
      isBracket: false,
      isPassword: true,
      id: `word-password`
    });

    // Add random words
    const availableWords = WORD_LIST.filter(w => w !== passwordWord);
    for (let i = 0; i < 15; i++) {
      const randomWord = availableWords[Math.floor(Math.random() * availableWords.length)];
      wordBank.push({
        word: randomWord,
        isBracket: false,
        isPassword: false,
        id: `word-${i}`
      });
    }

    // Add bracket sequences
    for (let i = 0; i < 5; i++) {
      const bracket = BRACKETS[Math.floor(Math.random() * BRACKETS.length)];
      wordBank.push({
        word: bracket,
        isBracket: true,
        isPassword: false,
        id: `bracket-${i}`
      });
    }

    // Shuffle
    setWords(wordBank.sort(() => Math.random() - 0.5));

    setMessages([
      "ROBCO INDUSTRIES UNIFIED OPERATING SYSTEM",
      "COPYRIGHT 2075-2077 ROBCO INDUSTRIES",
      "-SERVER 4-",
      "",
      "> WELCOME TO APOC-BNB TERMINAL",
      "> ACCESSING CLASSIFIED DATABASE...",
      "> PASSWORD REQUIRED",
      "",
      "> 4 ATTEMPT(S) REMAINING",
      ""
    ]);
  }, []);

  // Boot sequence
  useEffect(() => {
    const timer = setTimeout(() => {
      setBootComplete(true);
      initializeGame();
    }, 2000);
    return () => clearTimeout(timer);
  }, [initializeGame]);

  const handleWordClick = useCallback((clickedWord: TerminalWord) => {
    if (isHacked || isLocked) return;

    setMessages(prev => [...prev, `> ${clickedWord.word}`]);

    // Handle bracket sequences (remove duds)
    if (clickedWord.isBracket) {
      setMessages(prev => [...prev, "> DUD REMOVED"]);
      // Remove first available non-password word
      setWords(prevWords => {
        const duds = prevWords.filter(w => !w.isPassword && !w.isBracket && w.id !== clickedWord.id);
        if (duds.length > 0) {
          const dudToRemove = duds[0];
          return prevWords.filter(w => w.id !== dudToRemove.id && w.id !== clickedWord.id);
        }
        return prevWords.filter(w => w.id !== clickedWord.id);
      });
      return;
    }

    // Check if password is correct
    if (clickedWord.isPassword) {
      setMessages(prev => [...prev, "> ACCESS GRANTED", "> LOADING CLASSIFIED FILES...", "> DECRYPTING INCIDENT REPORTS..."]);
      setIsHacked(true);
      unlock("hacker");
      setLogs(getRandomLogs(5));
      setIncidentLogs(getRandomIncidentLogs(4));
      return;
    }

    // Wrong password - calculate similarity based on word characteristics (deterministic)
    const similarity = clickedWord.word.length % 4;
    setMessages(prev => [...prev, "> ACCESS DENIED", `> LIKENESS=${similarity}`]);

    setAttempts(prev => {
      const newAttempts = prev - 1;
      if (newAttempts === 0) {
        setMessages(m => [...m, "", "> TERMINAL LOCKED", "> PLEASE CONTACT ADMINISTRATOR"]);
        setIsLocked(true);
      } else {
        setMessages(m => [...m, `> ${newAttempts} ATTEMPT(S) REMAINING`]);
      }
      return newAttempts;
    });

    // Remove clicked word
    setWords(prevWords => prevWords.filter(w => w.id !== clickedWord.id));
  }, [isHacked, isLocked, unlock]);

  // Esc leaves the terminal, matching the "[ESC] EXIT" hint in the header
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const resetGame = () => {
    setAttempts(4);
    setIsHacked(false);
    setIsLocked(false);
    setMessages([]);
    setWords([]);
    setLogs([]);
    setIncidentLogs([]);
    initializeGame();
  };

  if (!bootComplete) {
    return (
      <main id="main-content" className="min-h-screen bg-black font-mono text-green-500 p-8 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-2"
        >
          <div className="text-xl">ROBCO INDUSTRIES</div>
          <div className="text-sm">UNIFIED OPERATING SYSTEM</div>
          <div className="mt-4">
            <div className="inline-block animate-pulse">█</div>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main id="main-content" className="min-h-screen bg-black font-mono text-green-500 p-4 md:p-8 relative overflow-hidden">
      {/* CRT Scanlines */}
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-transparent via-green-500/5 to-transparent bg-[length:100%_4px] opacity-30" />
      
      {/* CRT Glow */}
      <div className="fixed inset-0 pointer-events-none bg-green-500/5 mix-blend-screen" />

      <div className="max-w-4xl mx-auto">
        <div className="mb-4 flex justify-end">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center border border-green-500/50 px-3 text-sm uppercase tracking-widest hover:bg-green-500/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500"
          >
            [ESC] Exit terminal
          </Link>
        </div>

        {/* Messages Panel */}
        <div className="mb-8 p-4 border-2 border-green-500/50 bg-black/80 backdrop-blur-sm">
          <AnimatePresence mode="popLayout">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="leading-tight"
              >
                {msg}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Hacked Content - Show Logs */}
        {isHacked && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 border-2 border-green-500/50 bg-black/80 backdrop-blur-sm space-y-6"
          >
            <div className="text-xl mb-4">
              === CLASSIFIED BUNKER DATABASE ===
            </div>
            
            {logs.map((log, idx) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.3 }}
                className="border-l-2 border-green-500/30 pl-4 py-2"
              >
                <div className="text-sm opacity-70 mb-1">
                  [{log.type.toUpperCase()}] - {log.bunkerId === "system" ? "SYSTEM" : log.bunkerId.toUpperCase()}
                </div>
                <div className="mb-1">{log.content}</div>
                {log.from && (
                  <div className="text-xs opacity-50">
                    -- {log.from} | {log.date}
                  </div>
                )}
              </motion.div>
            ))}

            {/* Classified Incident Reports */}
            {incidentLogs.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: logs.length * 0.3 + 0.5 }}
                className="mt-8 pt-6 border-t-2 border-red-500/40"
              >
                <div className="text-xl mb-4 text-red-400 animate-pulse">
                  === [CLASSIFIED] INCIDENT REPORTS ===
                </div>
                <div className="text-xs text-red-400/70 mb-6">
                  CLEARANCE LEVEL: EYES ONLY | UNAUTHORIZED ACCESS WILL BE PROSECUTED
                </div>

                {incidentLogs.map((incident, idx) => (
                  <motion.div
                    key={incident.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: logs.length * 0.3 + 0.8 + idx * 0.4 }}
                    className="border-l-2 border-red-500/30 pl-4 py-3 mb-4"
                  >
                    <div className="text-red-400 font-bold mb-1">
                      [CLASSIFIED] INCIDENT REPORT: {incident.title}
                    </div>
                    <div className="text-xs opacity-70 space-y-0.5 mb-2">
                      <div>BUNKER: {incident.bunkerName.toUpperCase()}</div>
                      <div>DATE: {incident.date}</div>
                      <div>SEVERITY: {incident.severity.toUpperCase()}</div>
                    </div>
                    <div className="mb-2 text-green-400/90">
                      DETAILS: {incident.description}
                    </div>
                    <div className="text-sm opacity-70 mb-1">
                      RESOLUTION: {incident.resolution}
                    </div>
                    <div
                      className={`text-xs font-bold ${
                        incident.status === "ACTIVE INVESTIGATION"
                          ? "text-red-400 animate-pulse"
                          : "text-green-500/70"
                      }`}
                    >
                      STATUS: {incident.status}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            <button
              onClick={resetGame}
              className="mt-6 px-6 py-2 border-2 border-green-500 hover:bg-green-500/20 transition-colors"
            >
              &gt; RESET TERMINAL
            </button>
          </motion.div>
        )}

        {/* Word Bank - Only show if not hacked and not locked */}
        {!isHacked && !isLocked && words.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {words.map((word) => (
              <button
                key={word.id}
                onClick={() => handleWordClick(word)}
                className="p-3 border border-green-500/30 hover:border-green-500 hover:bg-green-500/10 transition-all text-left font-mono"
              >
                {word.word}
              </button>
            ))}
          </div>
        )}

        {/* Locked State */}
        {isLocked && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-2xl mb-4 animate-pulse">!!! TERMINAL LOCKED !!!</div>
            <button
              onClick={resetGame}
              className="mt-4 px-6 py-2 border-2 border-green-500 hover:bg-green-500/20 transition-colors"
            >
              &gt; REBOOT SYSTEM
            </button>
          </motion.div>
        )}

        {/* Footer */}
        <div className="mt-12 text-xs text-green-500/80 text-center">
          APOC-BNB TERMINAL ACCESS v2.1.7 | RobCo Industries (C) 2077
        </div>
      </div>
    </main>
  );
}
