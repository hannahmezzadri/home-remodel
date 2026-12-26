// LAYOUT of the house plan, in feet. x runs left to right, y runs from the backyard (negative) to the street.
// This is the only file to change when the plan changes. Walls are worked out from the room outlines:
// a wall is drawn wherever two rooms, or a room and the outdoors, share an edge.
//
// Room: id, name, p outline, f floor height, c ceiling height, wall colour, floor and ceiling finish.
//   g   rooms with the same g have no wall between them      n   true if the space is new
//   v   where you stand and the way you face: [x, y, degrees], 0 faces the backyard, 90 faces right
export const HEIGHTS = { first: 0, firstCeil: 8, second: 9, secondCeil: 16.8, base: -8, baseCeil: -1, garage: -2.5, garageCeil: 6, ground: -2.6 };
const H = HEIGHTS;
// Dining room front: 'wall' moves the whole wall out 2 ft, 'window' bumps out only the window, '' is the front as it is today.
// Front porch: 'none' (double doors and open steps), '' as it is today, 'small' covered entry, 'medium' 9 ft wide, 'full' across the whole front
export const frontPorch = 'full';
export const frontBump = 'wall';
// The paint list. BM is Benjamin Moore, SW is Sherwin-Williams. Walls are matte, trim is semi-gloss.
const white = '#ecebe6', BM = { simplyWhite: '#f6f6ed', classicGray: '#e3e0d7', walesGray: '#b9c5c3', tranquility: '#bbc3bb', boothbayGray: '#aab2b0', balboaMist: '#dad6cc', normandy: '#6d7e89' };
const SW = { rainCloud: '#536168', pureWhite: '#edece6', tricornBlack: '#2f2f30', reposeGray: '#ccc9c0' };
export const PAINT = { cabinets: BM.normandy, trim: BM.simplyWhite, ceiling: BM.simplyWhite, siding: SW.rainCloud, outsideTrim: SW.pureWhite, frontDoor: SW.tricornBlack, foundation: SW.reposeGray };
const paint = BM.classicGray; // living, dining, kitchen, entry, halls, stairs, basement and their closets
const L1 = { f: H.first, c: H.firstCeil, floor: 'redoak' }, L2 = { f: H.second, c: H.secondCeil, floor: 'redoak' }, L0 = { f: H.base, c: H.baseCeil }, G = { f: H.garage, c: H.garageCeil };
export const rooms = [
  // Basement
  { l: 0, id: 'finished', name: 'Playroom, TV side', p: [0,0, 11.4,0, 11.4,24.2, 5.4,24.2, 5.4,19, 0,19], ...L0, g: 'rc', wall: paint, crown: 1, floor: 'vinyl', v: [8.8, 20.6, -8] },
  { l: 0, id: 'bcloset', name: 'Closet', p: [0,19, 5.4,19, 5.4,24.2, 0,24.2], ...L0, wall: paint, floor: 'vinyl' },
  { l: 0, id: 'bstair', name: 'Basement stairs', p: [11.4,9.6, 15.3,9.6, 15.3,18, 11.4,18], f: H.base, c: 0, g: 'bs', wall: paint, floor: 'vinyl', noCeil: 1 },
  { l: 0, id: 'bland', name: 'Foot of the stairs', n: 1, p: [11.4,18, 17.7,18, 17.7,24.2, 11.4,24.2], ...L0, g: 'rc', wall: paint, crown: 1, floor: 'vinyl' },
  { l: 0, id: 'bback', name: 'Behind the stairs', n: 1, p: [11.4,0, 17.7,0, 17.7,9.6, 11.4,9.6], ...L0, g: 'rc', wall: paint, crown: 1, floor: 'vinyl', v: [12.4, 8, 62] },
  { l: 0, id: 'rec', name: 'Playroom', n: 1, p: [17.7,0, 27,0, 27,15.6, 32.2,15.6, 32.2,24.2, 17.7,24.2], ...L0, g: 'rc', wall: paint, crown: 1, floor: 'vinyl', v: [24.8, 9.6, -38] },
  { l: 0, id: 'boiler', name: 'Boiler room', n: 1, p: [27,6.3, 32.2,6.3, 32.2,15.6, 27,15.6], ...L0, wall: paint, floor: 'paintfloor' },
  { l: 0, id: 'bcloset2', name: 'Closet', n: 1, p: [27,0, 32.2,0, 32.2,6.3, 27,6.3], ...L0, wall: paint, floor: 'vinyl' },
  // First floor
  { l: 1, id: 'kitchen', name: 'Kitchen', n: 1, p: [0,-10, 19.6,-10, 19.6,14.1, 15.3,14.1, 15.3,9.6, 11.4,9.6, 11.4,12.1, 0,12.1], ...L1, wall: paint, crown: 1, v: [17.6, 7.4, -40] },
  { l: 1, id: 'dining', name: 'Dining room', p: frontBump === 'wall' ? [0,12.1, 11.4,12.1, 11.4,24.2, 10.4,24.2, 10.4,28.7, 0,28.7, 0,24.2] : [0,12.1, 11.4,12.1, 11.4,24.2, 0,24.2], ...L1, wall: paint, crown: 1, v: [9.9, 22.6, -30] },
  { l: 1, id: 'stair', name: 'Stairs', p: [11.4,9.6, 15.3,9.6, 15.3,18.7, 11.4,18.7], ...L1, g: 'en', wall: paint, noCeil: 1, noFloor: 1 },
  { l: 1, id: 'closet1', name: 'Closet', p: [15.3,14.1, 19.6,14.1, 19.6,16.7, 15.3,16.7], ...L1, wall: paint },
  { l: 1, id: 'entry', name: 'Front entry', p: [11.4,18.7, 15.3,18.7, 15.3,16.7, 19.6,16.7, 19.6,24.2, 11.4,24.2], ...L1, g: 'en', wall: paint, crown: 1, v: [12.3, 20.9, 82] },
  { l: 1, id: 'living', name: 'Living room', p: [19.6,0, 32.2,0, 32.2,24.2, 19.6,24.2], ...L1, wall: paint, crown: 1, v: [24.4, 22.6, 5] },
  { l: 1, id: 'half', name: 'Half bath', n: 1, p: [19.6,-10, 25,-10, 25,-4.4, 19.6,-4.4], ...L1, wall: '#ffffff', wallMat: 'wallpaper', floor: 'tile', v: [24.2, -5.9, -55] },
  { l: 1, id: 'coat', name: 'Hall', n: 1, p: [23.9,-4.4, 25,-4.4, 25,-10, 32.2,-10, 32.2,-8, 29.6,-8, 29.6,-1.9, 32.2,-1.9, 32.2,0, 23.9,0], ...L1, g: 'ct', wall: paint, crown: 1, v: [25.4, -.9, 28] },
  { l: 1, id: 'pantry', name: 'Pantry', n: 1, p: [19.6,-4.4, 23.9,-4.4, 23.9,0, 19.6,0], ...L1, wall: paint, v: [20.5, -1, 62] },
  { l: 1, id: 'steps', name: 'Steps to the mudroom', n: 1, p: [29.6,-8, 32.2,-8, 32.2,-1.9, 29.6,-1.9], f: H.garage, c: H.firstCeil, g: 'ct', wall: paint, crown: 1, floor: 'slate' },
  { l: 1, id: 'mud', name: 'Mudroom', n: 1, p: [32.2,-8, 43.3,-8, 43.3,-1.9, 32.2,-1.9], f: H.garage, c: H.firstCeil, crown: 1, g: 'ct', wall: BM.balboaMist, floor: 'slate', v: [42.4, -2.9, -72] },
  { l: 1, id: 'recess', name: 'Mudroom', n: 1, p: [32.2,-9.5, 38.9,-9.5, 38.9,-8, 32.2,-8], f: H.garage, c: H.garage + 9.75, wall: BM.balboaMist, floor: 'slate' },
  { l: 1, id: 'garage', name: 'Garage', p: [32.2,-1.9, 43.3,-1.9, 43.3,18.3, 32.2,18.3], ...G, wall: white, floor: 'concrete', v: [38.4, 17, -8] },
  // Second floor
  { l: 2, id: 'main', name: 'Main bedroom', p: [0,7.5, 11.4,7.5, 11.4,18.7, 12.55,18.7, 12.55,24.2, 0,24.2], ...L2, wall: BM.boothbayGray, v: [8.5, 12.6, 206] },
  { l: 2, id: 'walkin', name: 'Walk-in closet', n: 1, p: [0,-2.4, 9.7,-2.4, 9.7,4.3, 8.5,4.3, 8.5,7.5, 0,7.5], ...L2, wall: BM.boothbayGray, v: [5.2, 6.4, -28] },
  { l: 2, id: 'mbath', name: 'New main bath', n: 1, p: [0,-10, 11.5,-10, 11.5,0, 9.7,0, 9.7,-2.4, 0,-2.4], ...L2, wall: BM.balboaMist, floor: 'tile', v: [7.9, -5.6, -68] },
  { l: 2, id: 'hallcloset', name: 'Closet', n: 1, p: [9.7,0, 11.9,0, 11.9,4.3, 9.7,4.3], ...L2, wall: paint },
  { l: 2, id: 'laundry', name: 'Laundry', n: 1, p: [11.5,-10, 18,-10, 18,0, 11.5,0], ...L2, wall: BM.simplyWhite, v: [16.6, -1.1, -28] },
  { l: 2, id: 'hall', name: 'Upstairs hall', p: [11.9,0, 21.4,0, 21.4,7, 23.6,7, 23.6,12.3, 15.3,12.3, 15.3,10.4, 11.4,10.4, 11.4,7.5, 8.5,7.5, 8.5,4.3, 11.9,4.3], ...L2, g: 'hl', wall: paint, v: [22.4, 10.8, -62] },
  { l: 2, id: 'void', name: 'Stairs', p: [11.4,10.4, 15.3,10.4, 15.3,18.7, 11.4,18.7], f: H.firstCeil, c: H.secondCeil, g: 'hl', wall: paint, noFloor: 1 },
  { l: 2, id: 'closet2', name: 'Walk-in closet', n: 1, p: [21.4,0, 26.8,0, 26.8,7, 21.4,7], ...L2, wall: BM.tranquility, v: [25.6, 1.2, -140] },
  { l: 2, id: 'newbed', name: 'New bedroom', n: 1, p: [18,-10, 32.2,-10, 32.2,0, 18,0], ...L2, wall: BM.tranquility, molding: 1, v: [20.8, -8.5, 116] },
  { l: 2, id: 'jack', name: 'Hall bath', n: 1, p: [26.8,0, 32.2,0, 32.2,12.3, 23.6,12.3, 23.6,7, 26.8,7], ...L2, wall: BM.simplyWhite, floor: 'check', v: [24.7, 9.6, 72] },
  { l: 2, id: 'front', name: 'Front right bedroom', p: [19.65,12.3, 32.2,12.3, 32.2,24.2, 19.65,24.2], ...L2, wall: BM.walesGray, molding: 1, v: [22.9, 22.7, 48] },
  { l: 2, id: 'closet3', name: 'Closet', p: [15.3,12.3, 19.65,12.3, 19.65,18.7, 15.3,18.7], ...L2, wall: BM.walesGray },
  { l: 2, id: 'closet4', name: 'Work nook', p: [12.55,20.9, 19.65,20.9, 19.65,24.2, 12.55,24.2], ...L2, wall: BM.boothbayGray, v: [13.9, 22.5, 90] }, // width set by the windows on each side; the 3.3 ft depth is an estimate until it's measured
  { l: 2, id: 'chase', name: '', p: [12.55,18.7, 19.65,18.7, 19.65,20.9, 12.55,20.9], ...L2, wall: paint }, // taken up by the stairs and the closet behind; closed off
];
// Openings: [level, 'x' or 'y', where the wall sits, from, to, kind, extra]
//   'x' is a wall that runs front to back at that x. 'y' is a wall that runs side to side at that y.
//   win: extra is [sill, top] above the floor. door: extra 1 or -1 is the side it swings to, 2 or -2 to hinge it at the far end.
//   open: no door. out: outside door. glass: inside glass door, extra as for door. slide: sliding closet doors. pair: louvered doors that fold to each side, extra as for door. car: garage door. All are drawn open.
// Optional small roof over the front door, still undecided. bumpOut is the smaller, window-only bump out.
export const bumpOut = frontBump === 'window' && { x0: 3.2, x1: 10.2, y0: 24.2, y1: 26.2, z0: 1.15, z1: 7.15 }, wallBump = frontBump === 'wall' && { x0: 0, x1: 10.4, y0: 24.2, y1: 28.7, beam: 7.35 }, coveredEntry = false && !frontPorch && { x0: 13.6, x1: 18.6, y1: 28.2, beam: 7.35, eave: 7.95, rise: 1.5 };
// true: every door starts closed and opens by itself when you walk up to it. false: only the doors listed under closedDoors do.
export const allDoorsClosed = true;
// Doors kept closed (basement, two boiler room pairs, garage to mudroom, big garage door, front door, entry closet, kitchen to backyard); they open by themselves when you walk up to them. Level, wall line, where the opening starts.
export const closedDoors = [[1, -10, 3.1], [1, 9.6, 12], [1, -8, 39.6, 'dutch'], [1, 19.6, -3.2], [0, 5.4, 20.4], [0, 27, 6.9], [0, 27, 11.3], [1, -1.9, 39.6], [1, 18.3, 33.3], [1, 24.2, frontPorch ? 13.7 : 14.6], [1, 16.7, 16.2]];
// Roller shades on the first floor front and side windows: how far down (0 to 1), and how solid the fabric is (0 clear, 1 blocks the view). false removes them.
export const shades = { down: .5, opacity: .78, color: '#f6f2e8', main: { down: .5, color: '#e6d6bb' } }; // main: the main bedroom's shades
export const mudRoof = { ridge: 11, back: 8.7 }; // the low-slope roof over the taller mudroom: height at the garage ridge and at the back wall
export const openings = [
  [0,'x',0,1.4,4,'win',[5.5,6.7]], [0,'x',0,20.4,22.8,'win',[5.5,6.7]], [0,'x',32.2,20.2,22.8,'win',[5.5,6.7]],
  [0,'x',5.4,20.4,22.8,'door',-1], [0,'y',18,11.7,15,'open'], [0,'x',27,1.6,4.8,'open'], [0,'x',27,6.9,10.6,'pair',-1], [0,'x',27,11.3,15.1,'pair',-1],
  [1,'y',-10,8.65,11.65,'win',[3.9,7]], [1,'y',-10,14.5,18.5,'win',[3,7]], [1,'x',0,-7,-4.4,'win',[3.9,7]], [1,'x',0,16,18.8,'win'], bumpOut ? [1,'y',24.2,3.7,9.7,'bay',[1.5,6.9]] : wallBump ? [1,'y',28.7,2.6,7.8,'win',[2.2,6.8]] : [1,'y',24.2,5.1,8.3,'win'], [1,'y',24.2,23.9,27.1,'win'], [1,'x',32.2,20.5,23.3,'win'],
  [1,'y',-10,21.4,23.2,'win',[3.8,6.9]], [1,'y',-10,25.8,30.8,'win',[2.4,7]], [1,'y',-9.5,34,37,'win',[7.9,8.9]], [1,'y',-8,32.43,38.67,'open',[0,9.75]],
  [1,'y',-10,3.1,6.7,'out',2], frontPorch ? [1,'y',24.2,13.7,18.5,'out',-1] : [1,'y',24.2,14.6,17.6,'out',-1], [1,'y',-8,39.6,42.3,'out',2], [1,'y',18.3,33.3,42.3,'car'],
  [1,'y',12.1,.6,10.6,'open'], [1,'x',19.6,.3,11,'open'], [1,'y',0,24.2,29.2,'open'], [1,'x',19.6,-3.2,-.7,'door',-1],
  [1,'x',11.4,19.6,23.2,'open'], [1,'x',19.6,19.6,23.2,'open'],
  [1,'y',9.6,12,14.6,'door',-2], [1,'y',16.7,16.2,18.7,'door',1], [1,'x',25,-7.6,-5.2,'door',1], [1,'y',-1.9,39.6,42.3,'door',1],
  [2,'y',-10,4.6,7.6,'win',[3.6,6.8]], [2,'y',-10,14.95,17.35,'win'], [2,'y',-10,21.5,24.5,'win'], [2,'y',-10,27,30,'win'],
  [2,'x',32.2,-6.5,-3.7,'win',[4.3,6.8]], [2,'x',32.2,8.4,10.2,'win',[3.8,6.8]], [2,'x',32.2,14.7,17.3,'win'],
  [2,'y',24.2,3.23,5.43,'win'], [2,'y',24.2,9.8,12,'win'], [2,'y',24.2,21.54,23.74,'win'], [2,'y',24.2,28.11,30.31,'win'], [2,'x',0,11,13.6,'win'],
  [2,'y',7.5,8.75,11.2,'door',2], [2,'y',7.5,4,6.6,'open'], [2,'y',-2.4,4,6.6,'door',-2], [2,'x',12.55,21.05,24.05,'open',[0,7]],
  [2,'x',23.6,7.4,9.9,'door',1], [2,'x',19.65,13.4,15.4,'door',-1], [2,'y',12.3,20.9,23.2,'door',2],
  [2,'x',11.9,.35,3.95,'slide'], [2,'y',0,14.5,17.3,'door',-2], [2,'y',0,23.9,26.5,'door',-2], [2,'y',0,18.5,21.08,'door',-1],
];
// Stairs. up: first floor to second. down: first floor to basement. mud: back hall down to the mudroom.
export const stairs = {
  up: { x0: 11.4, x1: 15.3, start: 19.5, end: 10.4, n: 14, rise: 9 },
  down: { x0: 11.4, x1: 15.3, start: 10, end: 17.9, n: 12, rise: 8 },
  mud: { y0: -8, y1: -1.9, start: 29.6, end: 32, n: 4, rise: 2.5 },
};
export const beams = [[11.4,0,9.6], [11.4,18,24.2], [17.7,0,9.6], [17.7,18,24.2]]; // basement: x, from y, to y; 8 in deep where the walls came out
export const pipeBox = { x0: 26.3, x1: 26.98, y0: 0, y1: 24, drop: .4 }; // boxed run for the steam pipes under the basement ceiling
export const stoveCounter = 2.7; // front edge of the counter on the stove wall: 30 in from the wall. Cabinets, stove and hood sit forward to match
export const stoveWall = [['d', -9.8, -7.59], ['t', -7.59, -6.09], ['a', -6.09, -4.59], ['d', -4.59, -1.59], ['s', -1.59, -.84], ['v', 2.24, 3.24], ['m', 3.24, 4.84], ['d', 4.84, 6.35]]; // lower cabinets on the stove wall, back to front; the letters are explained in furniture.js
export const addressSign = ['WELCOME']; // gold letters on the black sign by the front doors
export const christmasTree = null; // for the holidays: { x: 30.1, y: 22.1, height: 7, width: 3.5 }, the front corner of the living room, in feet
export const island = { x0: 6, y0: -3.9, x1: 10, y1: 5.1, knee: 1.25 }; // kitchen island countertop, stools on the right; knee: how far the counter runs past the cabinets at the dining room end, for a stool there
export const microwaveCabinet = { x0: .26, x1: 1.65, y0: -9.75, y1: -7.75, sill: 3.13 }; // over the counter, right end of the stove wall
export const mudBuiltIns = { x0: 32.42, x1: 38.68, y0: -9.3, y1: -7.8, rows: [[.2, 1.62], [1.7, 2.27], [2.35, 2.92]], top: 3, rail: 6, hooks: 8 }; // set into the recess in the mudroom's back wall; heights from the mudroom floor
export const outside = { // back landing, front step, lot
  landing: { x0: 2.4, x1: 7.4, y0: -14, y1: -10, end: -17 }, stoop: { x0: 11.6, x1: 20.6, y0: 24.2, y1: 28.2, end: 30.2, top: -.6, ...{ medium: { x0: 11.6, x1: 20.6, y1: 29.1, end: 31.5, top: -.35 }, full: { x0: 10.6, x1: 32.2, y1: 29.1, end: 31.5, top: -.35 } }[frontPorch] },
  // front yard lot line 30 ft in front of the house, then sidewalk, grass strip, curb and street
  front: { walk: 56.7, verge: 60.4, curb: 65, far: 95, drive: [33, 46.2], pavers: [[13.6, 30.2, 18.6, 56.7], [18.6, 34.2, 33, 37.6]], trees: [[21.8, 48.3], [52.5, 48.3]], cherry: [5.5, 62.7] }, // trees: two young oaks the same size, one on each side of the driveway. cherry: 3-year-old cherry blossom in the grass strip by the curb, placed by eye
  mudSteps: { x0: 38.95, x1: 42.95, y0: -11, y1: -8, tread: 1, drop: 1, n: 2 }, // stone landing, with steps down to the side yard (larger x); drop is mudroom floor to yard
  lot: { x0: -11.5, x1: 59.1, y0: -45.9, y1: 54.1 }, house: { x0: 0, x1: 32.2, y0: -10, y1: 24.2 }, garage: { x0: 32.2, x1: 43.3, y0: -8, y1: 18.3 },
};
// Yard, all at ground level. Strips are x0, y0, x1, y1.
export const yard = {
  gravel: [[7.35, -11.7, 38.95, -9.6]], // band of small stones between the house and the patio, about 18 in wide
  patio: [[7, -20.5, 38.95, -11.7], [2, -20.5, 7, -17], // along the house; the rest runs left to the planted strip and all the way around the pool
    [-5.5, -20.5, 2, -17], [-5.5, -39, -3.3, -20.5], [-3.3, -39, 13.7, -37], [-3.3, -25, 13.7, -20.5], [13.7, -39, 17.7, -20.5],
    [-5.5, -17, 2.4, -10], [-5.5, -10, 0, -2.2]], // and level around the corner to the storage unit
  storage: { x0: -2.75, x1: -.08, y0: -9.7, y1: -2.7, front: 4.5, back: 5.1, doors: 4 }, // low storage unit for pool things against the side of the house, under the kitchen window; heights are above the pavers. null removes it
  strips: [[-11.3, -39, -5.5, -8], [-11.3, -45.7, 17.7, -39]], // planted strips, about 6 ft along the left fence and 7 ft along the back; the Green Giants stand in them
  table: { x0: 10, y0: -17, x1: 16, y1: -14, chairs: [11.6, 14.4] },
  path: [[38.95, -14, 49.5, -11], [44.95, -11, 46.5, -8], [46.5, -11, 49.5, 21.5], [42.8, 18.5, 46.5, 21.5]], // patio to the mudroom steps, the trash cans, the gate and the top of the driveway
  // the Green Giants are already there, about 9 ft tall
  greenGiants: [[-7.5, -41.5], [-2.5, -41.5], [2.5, -41.5], [7.5, -41.5], [12.5, -41.5], [-7.5, -36.5]], giantHeight: 9,
  maples: [[24, -43.2], [51.6, -42.4]], // already there; placed by eye
  playset: { x: 34.6, y: -39.8, size: 4.4, deck: 4, slide: 7, ramp: 4.6, beam: 7.8, high: 6.9, scale: .8 }, // already there, matched to a photo: back left corner of the tower; slide faces the house, climbing ramp on the left, swings on the right
  // patio look from the inspiration photo: white pergola fixed to the back wall, wicker seating, lanterns (x along the back wall) and a few flower pots
  pool: { x0: -3.3, y0: -37, x1: 13.7, y1: -25, edge: 1, lip: .35, depth: 5.2 }, // idea: in-ground plunge pool, 10 by 15 ft of water; x0 to y1 are the outside of its 1 ft striped tile edge, which stands lip above the lawn. null removes it
  pergola: { x0: 19.8, x1: 31, y0: -20.8, y1: -10.2, posts: [[20.2, -19.6], [30.6, -19.6]], under: 7.4 }, lanterns: [7.67, 20.1, 24.5, 31.5],
  seating: { sofa: [21.2, -14.5, 29.2, -11.9], table: [23.95, -17.2, 26.45, -15.6] }, beds: [], pots: [[19.1, -19.5, .62, 'pink'], [30.6, -18.55, .62, 'white'], [30.3, -12.45, .62, 'orange'], [8.2, -12.4, .55, 'pink']], // flower pots: x, y, size, main color
 
  // bushes on the neighbors' side of the fence: lilacs (tall, purple) among cherry laurels on the left side, only laurels along the back. Each run: from x, y to x, y; step is the spacing, lilac how often one comes up (0 for none)
  hedges: [{ from: [-13.6, -2.6], to: [-13.6, -48], step: 2.35, lilac: 3 }, { from: [-11.2, -48], to: [57.4, -48], step: 2.4, lilac: 0 }],
  // rain awnings over the two back doors: x from and to, wall line, height at the wall, depth
  awnings: [{ x0: 2.5, x1: 7.3, y: -10.2, h: 8.55, d: 3 }, { x0: 39.15, x1: 42.95, y: -8.2, h: 6.15, d: 3 }],
  // evergreens behind the back fence, seen in the photo; not part of this yard
  neighborGreens: [[26, 14], [29.2, 15.5], [32.4, 14.5], [35.6, 13], [38.6, 13.5], [41.6, 12.5], [44.4, 12]], grill: { x: 36.55, y: -19.45 }, prep: { x0: 31.45, x1: 34.1, y0: -20.35, y1: -18.35 }, // new: BBQ on the yard side of the patio, lid facing the house
  trash: { x0: 43.55, x1: 46.5, y0: -7, y1: -1, h: 4 }, gate: { y: 14, x0: 46.5, x1: 49.5 }, hydrangea: [56.6, 11.5], arbor: { x0: 46.3, x1: 49.7, y0: 13, y1: 15, spring: 6.4 }, pine: { x: -8.4, y: 1, h: 36, bare: .6 }, // both already there
};
// Outdoor stops on the Backyard and Front yard maps. v: where you stand and which way you face, as for rooms. m: where the dot sits. at: label position.
export const places = [
  { id: 'patio', yard: 'back', l: 1, name: 'Patio', v: [18.5, -23.6, -136], m: [13, -15.5], at: [13, -20.4] },
  { id: 'pergola', yard: 'back', l: 1, name: 'Pergola', v: [18.4, -25.5, 145], m: [25.4, -15.3], at: [27, -19.6] },
  { id: 'pool', yard: 'back', l: 1, name: 'Plunge pool', v: [18.6, -28.6, -101], m: [5.2, -29.6], at: [5.2, -25.4] },
  { id: 'storage', yard: 'back', l: 1, name: 'Storage', v: [-4.4, -15.8, 165], m: [-1.4, -6.2], at: [-5.2, -10.6] },
  { id: 'giants', yard: 'back', l: 1, name: 'Green Giants', v: [17.4, -24.6, -42], m: [2.5, -41.5], at: [3.6, -36.6] },
  { id: 'maple1', yard: 'back', l: 1, name: 'Middle maple', v: [22, -22, 7], m: [24, -43], at: [22.9, -37.4] },
  { id: 'maple2', yard: 'back', l: 1, name: 'Corner maple', v: [54.5, -23.5, -7], m: [51.6, -42.4], at: [49.6, -37.4] },
  { id: 'playset', yard: 'back', l: 1, name: 'Playset', v: [44.5, -21.5, -27], m: [36.8, -34], at: [36.8, -29.4] },
  { id: 'grill', yard: 'back', l: 1, name: 'BBQ', v: [36, -12.6, 4], m: [36.5, -19.4], at: [38.2, -23.8] },
  { id: 'trash', yard: 'back', l: 1, name: 'Trash cans', v: [52.6, -9.5, -121], m: [45, -4], at: [51.6, .8] },
  { id: 'gate', yard: 'back', l: 1, name: 'Gate', v: [48, 4.5, 175], m: [48, 14], at: [48, 18.6] },
  { id: 'backview', yard: 'back', l: 1, name: 'Back of house', v: [18.4, -44.4, 178], m: [21.4, -33.4], at: [21.4, -29.2] },
  { id: 'frontview', yard: 'front', l: 1, name: 'Whole front', v: [13, 83, 7], m: [13, 83], at: [13, 78.6] },
  { id: 'frontdoor', yard: 'front', l: 1, name: 'Front door', v: [16.1, 38, 0], m: [16.1, 27.4], at: [16.1, 33] },
  { id: 'driveway', yard: 'front', l: 1, name: 'Driveway', v: [38.5, 44, -6], m: [39.6, 36], at: [39.6, 41] },
  { id: 'frontgate', yard: 'front', l: 1, name: 'Fence gate', v: [48, 24, 0], m: [48, 14], at: [51.4, 19.4] },
];
// Guided tour: [room id, what to say]
export const tour = [
  ['frontview', 'This is the front of the house from the street, matched to photos. The front stays about the same as today.'],
  ['entry', 'You come in the front door. The stairs, dining room and living room stay where they are today.'],
  ['living', 'A 5 ft opening leads back to the hall, and a wide one joins the kitchen. The corner between them stays solid, likely with a post.'],
  ['coat', 'This hall replaces part of the sunroom. It has a wide window onto the yard and leads to the half bath and mudroom.'],
  ['half', 'The half bath moves here, tucked into the back corner.'],
  ['mud', 'The mudroom is a few steps down, with no wall or door in between. Built-ins with a tall row for boots, two rows of shoes and jacket hooks sit flush in the back wall, there are low hooks for the kids across from them, and doors lead to the garage and backyard.'],
  ['trash', 'Outside the mudroom, the trash cans sit in a covered box beside the garage. The path carries on through a small gate to the street.'],
  ['patio', 'The patio runs along the back of the house and on around the plunge pool, with a table for six, a BBQ, and a couch under a white pergola. Your playset stays between the two maples, and the Green Giants stay where they are.'],
  ['kitchen', 'The kitchen grows from about 160 to 390 sq ft and opens to the dining room and living room. A breakfast nook fills the back corner.'],
  ['pantry', 'A walk-in pantry opens off the kitchen, with shelves on two walls.'],
  ['dining', 'A 10 ft opening joins the dining room to the kitchen.'],
  ['hall', 'Upstairs, the hall reaches all three bedrooms. A closet with sliding doors replaces the linen closet, and the main bedroom door has its own short hallway, set back from the stairs.'],
  ['laundry', 'The laundry room is up here now, close to all three bedrooms.'],
  ['main', 'The main bedroom gains floor space because its sliding closet comes out. The small closet at the front is now a wide, shallow work nook with a desk across the far end.'],
  ['walkin', 'Today\u2019s bathroom and a little more become a walk-in closet of about 90 sq ft.'],
  ['mbath', 'Behind it is the new main bath, over the kitchen.'],
  ['newbed', 'The small bedroom moves to the back, with its own door from the hall and room for a full bed. It has a walk-in closet of its own.'],
  ['jack', 'Its old space becomes a hall bath of about 85 sq ft, shared by both bedrooms and reached from the hall.'],
  ['front', 'The front right bedroom stays the same size and shares that bath.'],
  ['finished', 'The basement is a kids\u2019 playroom, in one open space that loops around the stairs. The couch and TV stay on this side.'],
  ['bback', 'You can walk behind the stairs from one side to the other. Beams replace the old walls.'],
  ['rec', 'The play area has bean bags, a soft rug, low shelves for toys, and a small counter with a sink beside the fridge. Two exercise bikes stand by the front window, and a closet fills the back corner.'],
];
