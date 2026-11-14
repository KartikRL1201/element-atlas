import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

export interface RippleHandle {
  pulse: (x: number, y: number, size: number) => void
}

interface Ripple { id: number; x: number; y: number; size: number }

const InteractionRipples = forwardRef<RippleHandle>(function InteractionRipples(_, ref) {
  const [ripples, setRipples] = useState<Ripple[]>([])
  const nextId = useRef(0)
  useImperativeHandle(ref, () => ({
    pulse: (x, y, size) => setRipples((current) => [...current.slice(-5), { id: ++nextId.current, x, y, size }]),
  }), [])
  return (
    <div className="interaction-ripples" aria-hidden="true">
      {ripples.map((ripple) => <span key={ripple.id} className="interaction-ripple"
        style={{ left: ripple.x, top: ripple.y, '--ripple-size': `${ripple.size}px` } as CSSProperties}
        onAnimationEnd={() => setRipples((current) => current.filter(({ id }) => id !== ripple.id))} />)}
    </div>
  )
})

export default InteractionRipples
