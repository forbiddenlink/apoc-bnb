import { useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ACHIEVEMENTS, type AchievementId } from '@/lib/achievements'
import { useAppStore } from '@/lib/store'

/** Returns an unlock function that toasts the first time each achievement is earned. */
export function useAchievement(): (id: AchievementId) => void {
  const unlockAchievement = useAppStore((s) => s.unlockAchievement)
  const router = useRouter()

  return useCallback(
    (id: AchievementId) => {
      if (!unlockAchievement(id)) return
      const achievement = ACHIEVEMENTS.find((a) => a.id === id)
      if (!achievement) return
      toast.success(`Achievement unlocked: ${achievement.title}`, {
        description: achievement.description,
        action: { label: 'View', onClick: () => router.push('/profile#achievements') },
      })
    },
    [unlockAchievement, router]
  )
}
