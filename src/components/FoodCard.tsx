import { displayDishName } from '../constants'
import type { Dish } from '../types'

interface FoodCardProps {
  dish: Dish
  state?: 'dim' | 'hot' | 'normal'
  showWeight?: boolean
  hotLabel?: string
}

function weightLabel(dish: Dish): string {
  if (dish.weight === 3) return '主推'
  if (dish.weight === 2) return '加餐'
  return '常见'
}

export function FoodCard({ dish, state = 'normal', showWeight, hotLabel }: FoodCardProps) {
  const meta = state === 'hot' && hotLabel ? hotLabel : showWeight ? weightLabel(dish) : '等概率'
  return (
    <article className={`food-card ${state !== 'normal' ? `is-${state}` : ''}`} aria-label={displayDishName(dish)}>
      <span className="card-topline" />
      <div className="food-visual">
        {dish.image ? <img src={dish.image} alt="" /> : <span className="food-emoji">{dish.emoji || '🍚'}</span>}
      </div>
      <strong className="food-name">{displayDishName(dish)}</strong>
      <span className="food-meta">{meta}</span>
    </article>
  )
}
