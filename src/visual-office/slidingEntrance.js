export const slidingEntranceStates = {
  CLOSED: 'closed',
  OPENING: 'opening',
  OPEN: 'open',
  CLOSING: 'closing',
}

export const slidingEntranceTiming = {
  openingMs: 450,
  closingMs: 450,
  holdOpenMs: 700,
}

export const nextSlidingEntranceState = (currentState, event) => {
  const state = currentState || slidingEntranceStates.CLOSED
  if (event === 'approach') {
    if (state === slidingEntranceStates.OPEN || state === slidingEntranceStates.OPENING) return state
    return slidingEntranceStates.OPENING
  }
  if (event === 'opened') return slidingEntranceStates.OPEN
  if (event === 'clear') {
    if (state === slidingEntranceStates.CLOSED || state === slidingEntranceStates.CLOSING) return state
    return slidingEntranceStates.CLOSING
  }
  if (event === 'closed') return slidingEntranceStates.CLOSED
  return state
}

