import { useEffect, useRef } from 'react'
import { usePetStore } from '@/store/usePetStore'
import { PET_TYPE_INFO } from '@/utils/storage'
import { checkAndNotify } from '@/utils/notification'

export function usePetDecay() {
  const decay = usePetStore((state) => state.decay)
  const init = usePetStore((state) => state.init)
  const pets = usePetStore((state) => state.pets)
  const initialized = useRef(false)
  const lastCheckRef = useRef<number>(0)

  useEffect(() => {
    if (!initialized.current) {
      init()
      initialized.current = true
    }

    const interval = setInterval(() => {
      decay()

      const now = Date.now()
      if (now - lastCheckRef.current >= 10000) {
        lastCheckRef.current = now
        pets.forEach((pet) => {
          const petEmoji = PET_TYPE_INFO[pet.petType].emoji
          checkAndNotify(pet.petName, petEmoji, pet.hunger, pet.happiness, 30)
        })
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [decay, init, pets])
}
