const directionToStill = {
  down: 'front',
  up: 'back',
  left: 'left',
  right: 'right',
}

const resolveSpriteSource = (sprite, state, direction, frame = 0) => {
  if (!sprite) return null
  if (state === 'walking') {
    const frames = sprite.walking?.[direction]
    return frames?.[frame % frames.length] || sprite[directionToStill[direction]] || sprite.idle
  }
  if (state === 'sitting') return sprite.front || sprite.idle
  return sprite[directionToStill[direction]] || sprite.idle
}

export function OfficeCharacterSprite({ character, state = 'idle', direction = 'down', frame = 0 }) {
  const src = resolveSpriteSource(character.sprite, state, direction, frame)
  if (!src) return null

  return <img
    className="office-character-sprite"
    src={src}
    alt=""
    draggable="false"
    data-sprite-state={state}
    data-sprite-direction={direction}
    aria-hidden="true"
  />
}
