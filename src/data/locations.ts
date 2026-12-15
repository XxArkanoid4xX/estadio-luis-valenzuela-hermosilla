import { aisleCenters, ROW_RUN, SECTORS, standPoint, step, type Point, type SectorId } from '../model/layout.ts';

export interface Block {
  id: string;
  stand: SectorId;
  number: number;
  start: number;
  end: number;
}

export interface Seat {
  id: string;
  block: Block;
  row: number;
  number: number;
  position: Point;
  yaw: number;
  shade: number;
}

const codes: Record<SectorId, string> = { pacifico: 'P', andes: 'A', norte: 'N', sur: 'S' };
const yaw: Record<SectorId, number> = { pacifico: Math.PI / 2, andes: -Math.PI / 2, norte: 0, sur: Math.PI };
const pad = (number: number) => String(number).padStart(2, '0');

export const locations = SECTORS.map(stand => {
  const aisles = aisleCenters(stand);
  const edges = [-stand.span, ...aisles, stand.span];
  const blocks = Array.from({ length: stand.blocks }, (_, index): Block => ({
    id: codes[stand.id] + '-B' + pad(index + 1),
    stand: stand.id,
    number: index + 1,
    start: edges[index] + (index === 0 ? 1.15 : .77),
    end: edges[index + 1] - (index === stand.blocks - 1 ? 1.06 : .77),
  }));
  const seats = blocks.map(() => [] as Seat[][]);
  for (let r = 0; r < stand.rows; r++) {
    const row = r + 1;
    const { depth, height } = step(r);
    const entries = blocks.map(() => [] as Seat[]);
    // Mantiene la secuencia de posiciones y colores de las instancias originales.
    for (let along = -stand.span + 1.15; along < stand.span - 1.06; along += .51) {
      if (aisles.some(aisle => Math.abs(aisle - along) < .77)) continue;
      const index = aisles.filter(aisle => aisle < along).length;
      const block = blocks[index];
      const number = entries[index].length + 1;
      const column = Math.floor(along / .51);
      const pattern = ((Math.floor((along + r * .31) / 4.3) % 4) + 4) % 4;
      const shade = pattern === 0 ? 0 : 1 + (Math.abs(column * 53 + r * 97) % 23 < 2 ? 2 : pattern === 3 ? 1 : 0);
      entries[index].push({
        id: block.id + '-F' + pad(row) + '-A' + pad(number), block, row, number,
        position: standPoint(stand, along, depth + ROW_RUN * .61, height),
        yaw: yaw[stand.id], shade,
      });
    }
    for (const [index, rowSeats] of entries.entries()) seats[index].push(rowSeats);
  }
  return { ...stand, sections:blocks, seats };
});

export function rowOptions(block: Block) {
  const rows = locations.find(stand => stand.id === block.stand)?.seats[block.number - 1] ?? [];
  return rows.flatMap((row, index) => row.length ? [index + 1] : []);
}

export function seatsInRow(block: Block, row: number) {
  return locations.find(stand => stand.id === block.stand)?.seats[block.number - 1]?.[row - 1] ?? [];
}

export function findSeat(value: string): Seat | undefined {
  const match = value.trim().toUpperCase().match(/^([APNS])[\s-]*B(\d{1,2})[\s-]*F(\d{1,2})[\s-]*A(\d{1,2})$/);
  if (!match) return;
  const block = locations.flatMap(stand => stand.sections).find(item => item.id === match[1] + '-B' + pad(Number(match[2])));
  return block ? seatsInRow(block, Number(match[3]))[Number(match[4]) - 1] : undefined;
}

export function seatDistance(seat: Seat) {
  return Math.hypot(seat.position[0], seat.position[2]);
}
