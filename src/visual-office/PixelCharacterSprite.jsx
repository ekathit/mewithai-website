const pixelSprites = {
  may: {
    palette: {
      outline: '#2a2521',
      hair: '#211e1b',
      hairLight: '#4a3a31',
      skin: '#d9b08f',
      skinLight: '#e9c2a3',
      blush: '#bf806b',
      eye: '#171615',
      jacket: '#263e61',
      jacketDark: '#1a2b46',
      blouse: '#f7ead8',
      tie: '#d8582b',
      pants: '#303743',
      shoe: '#171615',
    },
    blocks: [
      ['outline', 10, 1, 12, 1], ['outline', 7, 2, 18, 3], ['outline', 5, 5, 22, 12], ['outline', 7, 17, 18, 3],
      ['hair', 8, 3, 16, 4], ['hair', 7, 6, 6, 10], ['hair', 20, 6, 5, 10], ['hairLight', 13, 3, 8, 2], ['hairLight', 22, 8, 2, 5],
      ['skin', 9, 8, 14, 9], ['skinLight', 11, 8, 10, 3], ['skin', 8, 11, 2, 4], ['skin', 22, 11, 2, 4],
      ['eye', 11, 12, 2, 2], ['eye', 19, 12, 2, 2], ['blush', 10, 16, 2, 1], ['blush', 21, 16, 2, 1], ['eye', 15, 17, 3, 1],
      ['outline', 8, 21, 17, 10], ['jacket', 9, 21, 15, 9], ['jacketDark', 7, 24, 4, 7], ['jacketDark', 23, 23, 3, 7],
      ['blouse', 13, 21, 7, 8], ['tie', 16, 23, 2, 5],
      ['skin', 6, 31, 3, 2], ['skin', 26, 30, 3, 2],
      ['outline', 11, 31, 5, 6], ['outline', 18, 31, 5, 6], ['pants', 12, 31, 3, 5], ['pants', 19, 31, 3, 5],
      ['shoe', 9, 37, 7, 2], ['shoe', 18, 37, 7, 2],
    ],
  },
  prim: {
    palette: {
      outline: '#2d211d',
      hair: '#3b241f',
      hairPop: '#8a4635',
      skin: '#d8ab8b',
      skinLight: '#eac09c',
      blush: '#c67665',
      eye: '#171615',
      top: '#c6534d',
      topDark: '#883534',
      accent: '#ffd166',
      pants: '#2e3143',
      shoe: '#171615',
    },
    blocks: [
      ['outline', 11, 0, 11, 1], ['outline', 7, 1, 18, 4], ['outline', 4, 5, 23, 13], ['outline', 7, 18, 18, 2],
      ['hair', 8, 2, 15, 4], ['hair', 5, 6, 8, 13], ['hair', 20, 5, 6, 9], ['hairPop', 5, 17, 5, 4], ['hairPop', 18, 2, 6, 2],
      ['skin', 10, 8, 13, 9], ['skinLight', 12, 8, 9, 3], ['skin', 9, 11, 2, 4], ['skin', 22, 11, 2, 4],
      ['eye', 12, 12, 2, 2], ['eye', 19, 11, 2, 2], ['blush', 11, 16, 2, 1], ['blush', 21, 15, 2, 1], ['eye', 15, 17, 4, 1],
      ['outline', 7, 21, 19, 10], ['top', 8, 21, 17, 9], ['topDark', 6, 23, 4, 8], ['topDark', 25, 21, 3, 9],
      ['accent', 20, 21, 3, 8], ['accent', 10, 22, 6, 2],
      ['skin', 5, 31, 3, 2], ['skin', 27, 30, 3, 2],
      ['outline', 11, 31, 5, 6], ['outline', 18, 31, 5, 6], ['pants', 12, 31, 3, 5], ['pants', 19, 31, 3, 5],
      ['shoe', 9, 37, 7, 2], ['shoe', 19, 36, 7, 2],
    ],
  },
  pen: {
    palette: {
      outline: '#403a34',
      hair: '#e8dfd0',
      hairShadow: '#afa69a',
      skin: '#d1aa8c',
      skinLight: '#e2bd9c',
      blush: '#bd7f6b',
      eye: '#171615',
      blouse: '#f3e0ca',
      cardigan: '#8c735a',
      apron: '#b99a71',
      pants: '#62584e',
      shoe: '#1d1a17',
    },
    blocks: [
      ['outline', 9, 1, 13, 2], ['outline', 6, 3, 20, 5], ['outline', 5, 8, 22, 10], ['outline', 7, 18, 19, 3],
      ['hair', 9, 2, 12, 4], ['hair', 7, 5, 7, 12], ['hair', 19, 5, 6, 12], ['hairShadow', 21, 2, 5, 5], ['hairShadow', 6, 14, 4, 3],
      ['skin', 10, 9, 13, 8], ['skinLight', 12, 9, 9, 3], ['skin', 9, 12, 2, 4], ['skin', 22, 12, 2, 4],
      ['eye', 12, 13, 2, 2], ['eye', 19, 13, 2, 2], ['blush', 10, 16, 3, 1], ['blush', 21, 16, 3, 1], ['eye', 15, 17, 4, 1],
      ['outline', 7, 21, 20, 10], ['cardigan', 8, 21, 18, 9], ['blouse', 11, 21, 12, 4], ['apron', 12, 24, 9, 7],
      ['cardigan', 6, 24, 4, 7], ['cardigan', 26, 24, 3, 7],
      ['skin', 5, 31, 3, 2], ['skin', 29, 31, 2, 2],
      ['outline', 11, 31, 5, 6], ['outline', 18, 31, 5, 6], ['pants', 12, 31, 3, 5], ['pants', 19, 31, 3, 5],
      ['shoe', 9, 37, 7, 2], ['shoe', 18, 37, 7, 2],
    ],
  },
}

export function PixelCharacterSprite({ character, state = 'idle_down' }) {
  const sprite = pixelSprites[character.id]
  if (!sprite) return null

  return <svg
    className={`pixel-character-sprite pixel-sprite-${character.id}`}
    viewBox="0 0 32 40"
    shapeRendering="crispEdges"
    aria-hidden="true"
    data-sprite-state={state}
  >
    {sprite.blocks.map(([tone, x, y, width, height], index) => (
      <rect key={`${tone}-${index}`} x={x} y={y} width={width} height={height} fill={sprite.palette[tone]} />
    ))}
  </svg>
}
