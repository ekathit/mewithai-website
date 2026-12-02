const wrap = i => (i + 4) % 4
export function swipeDirection(dx, dy) {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4) return 0
  return dx < 0 ? 1 : -1
}
export const initialCarousel = { selected: 0, position: 1, mode: 'explore', moving: false }
export function carouselReducer(state, action) {
  switch (action.type) {
    case 'open': {
      if (!Number.isInteger(action.index) || action.index < 0 || action.index > 3) return state
      return { selected: action.index, position: action.index + 1, mode: 'focus', moving: state.mode === 'focus' && state.selected !== action.index && !action.reduced }
    }
    case 'move': {
      if (state.moving || ![-1, 1].includes(action.direction)) return state
      const selected = wrap(state.selected + action.direction)
      const mode = action.automatic ? state.mode : 'focus'
      const moving = state.mode === 'focus' && !action.reduced
      return { selected, position: moving ? state.position + action.direction : selected + 1, mode, moving }
    }
    case 'settle': return { ...state, position: state.selected + 1, moving: false }
    case 'explore': return { ...state, position: state.selected + 1, mode: 'explore', moving: false }
    default: return state
  }
}
