import { C } from "../gfx/palette";
import { type AreaData, DOOR_LOCKED, E, N, S, W } from "../world/area";
import { AreaBuilder } from "../world/builder";
import { BRICK, STONE, TIMBER } from "../world/walls";
import { TEST_EVENTS } from "./testEvents";

/**
 * A placeholder area for trying out exploration; it is not game content.
 * It has every kind of place the first-person view has to cope with: a long
 * street, an open square, a hall with inner rooms, corridors, plain and
 * locked doors and one illusionary wall.
 *
 *   rows 0-1          the street, running the whole width
 *   x 0-5,  y 2-7     the square
 *   x 6-11, y 2-6     the brick hall, with a lane (y 7) south of it
 *   x 12              an alley running south from the street
 *   x 13-15           two timber sheds and a fenced garden
 *   x 0-10, y 8-15    the stone keep: two corridors with rooms off them
 */
export function buildTestArea(): AreaData {
  const b = new AreaBuilder("test-grounds", "TEST GROUNDS", 16, 16);
  b.box(0, 0, 15, 15, STONE);

  // Brick hall: a west room, an east room and a store in the south-east corner.
  b.room(6, 2, 11, 6, BRICK);
  b.vwall(9, 2, 6, BRICK);
  b.hwall(9, 11, 5, BRICK);
  b.door(8, 2, N).door(6, 4, W).door(9, 4, W).door(10, 5, N).door(10, 6, S);

  // Timber sheds on the east side; the second is locked.
  b.room(13, 2, 15, 4, TIMBER).door(13, 3, W);
  b.room(13, 6, 15, 8, TIMBER).door(13, 7, W, DOOR_LOCKED);

  // Garden fences.
  b.hwall(13, 14, 11, TIMBER).vwall(14, 13, 14, TIMBER);

  // Stone keep: corridor (y 8), three rooms, corridor (y 12), three rooms.
  b.room(0, 8, 10, 15, STONE);
  b.hwall(0, 10, 9, STONE).hwall(0, 10, 12, STONE).hwall(0, 10, 13, STONE);
  b.vwall(3, 9, 11, STONE).vwall(6, 9, 11, STONE);
  b.vwall(4, 13, 15, STONE).vwall(8, 13, 15, STONE);
  b.door(2, 8, N).door(10, 12, E);
  b.door(1, 9, N).door(4, 9, N).door(8, 9, N);
  b.door(1, 12, N).door(8, 12, N);
  b.door(2, 13, N).door(5, 13, N, DOOR_LOCKED).door(9, 13, N);
  // The locked room can also be entered through its west wall.
  b.illusion(4, 14, W);

  return b.build({
    wallSet: "test",
    sky: C.Cyan,
    ground: C.Green,
    ceiling: C.Black,
    floor: C.DarkGrey,
    areaMapAllowed: true,
    start: { x: 8, y: 1, facing: S },
    // Eight quiet hours, then a small chance at every tick that something turns up.
    rest: { quietMinutes: 480, interruptChance: 2 },
    events: TEST_EVENTS,
  });
}
