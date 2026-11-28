import { useLayoutEffect, useRef, useState } from 'react'
import type { Dish } from '../types'
import { FoodCard } from './FoodCard'

interface ReelProps {
  items: Dish[]
  centerIndex: number
  spinning: boolean
  spinKey: number
  showWeight?: boolean
  hotLabel?: string
  onFinish?: () => void
}

export function Reel({ items, centerIndex, spinning, spinKey, showWeight, hotLabel, onFinish }: ReelProps) {
  const reelRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const [translate, setTranslate] = useState(0)
  const [animating, setAnimating] = useState(false)

  useLayoutEffect(() => {
    const reel = reelRef.current
    const strip = stripRef.current
    if (!reel || !strip) return

    const card = strip.querySelector<HTMLElement>('.food-card')
    const cardWidth = card?.offsetWidth ?? 96
    const gap = Number.parseFloat(getComputedStyle(strip).gap) || 12
    const target = reel.clientWidth / 2 - (centerIndex * (cardWidth + gap) + cardWidth / 2)

    if (!spinning) {
      setAnimating(false)
      setTranslate(target)
      return
    }

    setAnimating(false)
    setTranslate(0)
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        setAnimating(true)
        setTranslate(target)
      })
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [centerIndex, items.length, spinKey, spinning])

  return (
    <div className={`reel ${spinning ? 'is-spinning' : 'is-settled'}`} ref={reelRef}>
      <div className="reel-fade reel-fade-left" />
      <div className="reel-fade reel-fade-right" />
      <div
        ref={stripRef}
        className={`reel-strip ${animating ? 'is-animating' : ''}`}
        style={{ transform: `translate3d(${translate}px, 0, 0)` }}
        onTransitionEnd={(event) => {
          if (event.target !== stripRef.current) return
          if (event.propertyName !== 'transform') return
          if (!animating) return
          onFinish?.()
        }}
      >
        {items.map((dish, index) => (
          <FoodCard
            key={`${dish.id}-${index}-${spinKey}`}
            dish={dish}
            showWeight={showWeight}
            hotLabel={hotLabel}
            state={spinning ? 'dim' : index === centerIndex ? 'hot' : 'dim'}
          />
        ))}
      </div>
      <div className="reel-marker" aria-hidden="true"><span /><span /></div>
    </div>
  )
}
