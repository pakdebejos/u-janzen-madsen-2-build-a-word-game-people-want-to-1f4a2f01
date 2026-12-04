// Word Grid theme + hidden words. One clear job: the numbers and
// words every other module reads.
export const VIEW = { w: 1280, h: 720 };
export const THEME = {
  name: 'WORD GRID',
  sub: 'Six words hide in the grid. Trace them out.',
  bg: '#0e1c22',
  ink: '#e8f4f2',
  dim: '#8fb8b0',
  accent: '#39d0ba',
  accent2: '#ffb347',
  good: '#7dd069',
  bad: '#e5484d',
  tile: '#17333d',
  tileEdge: '#39d0ba',
  timeTotal: 150,
};
export const WORDS = [
  ['PLANET', 'It orbits a star'],
  ['FORGE', 'Where hot metal is shaped'],
  ['EMBER', 'A small glowing coal'],
  ['QUEST', 'A long search for glory'],
  ['CROWN', 'It sits on a royal head'],
];
export const GRID_N = 5;
