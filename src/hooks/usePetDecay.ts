import { useEffect, useRef } from 'react'
import { usePetStore } from '@/store/usePetStore'

export function usePetDecay() {
  const decay = usePetStore((state) => state.decay)
  const init = usePetStore((state) => state.init)
  const initialized = useRef(false)

  useEffect(() => {
    if (!initialized.current) {
      init()
      initialized.current = true
    }

    const interval = setInterval(() => {
      decay()
    }, 1000)

    return () => clearInterval(interval)
  }, [decay, init])
}
