// The figures were drawn at different distances: in one picture the face fills nearly half of the height, in the next a
// third. Measured for every picture, as parts of its height: the size of the face (between the height of the head and that
// of the face from the eyes to the chin), and how far below the upper edge the head begins (or what is held above it).
// Whoever shows a figure asks for a size of the face, not of the picture: .film-who in opening.css, and cutin.css. The TV
// (tv/results.css) has them as backgrounds, with heights worked out from these numbers.
export const FACES = {
  'cut/guardian-attack': [.433, .063], 'cut/luddite-attack': [.394, .096],
  'cut/guardian-win': [.403, .065], 'cut/luddite-win': [.409, .127],
  'cut/guardian-hit': [.463, .059], 'cut/luddite-hit': [.433, .127],
  'cut/guardian-dodge': [.375, .093], 'cut/luddite-dodge': [.422, .068],
  'cut/guardian-sabotage': [.392, .112], 'cut/luddite-sabotage': [.39, .083],
  'cut/guardian-trap': [.413, .063],
  'end/guardian-wait': [.243, .054], 'end/luddite-wait': [.286, .072],
  'end/guardian-win': [.256, .059], 'end/luddite-win': [.27, .029],
  'end/guardian-draw': [.238, .055], 'end/luddite-draw': [.24, .091],
  'end/guardian-lose': [.26, .036], 'end/luddite-lose': [.27, .117],
};
export function fitFace(node, name) {
  const [face, crown] = FACES[name];
  node.style.setProperty('--face-part', face); node.style.setProperty('--crown', crown);
  return node;
}
