/* eslint-disable no-console */
/* eslint-disable ts/no-unsafe-assignment */
/* eslint-disable antfu/no-top-level-await */
import * as Bun from 'bun'

const sql = new Bun.SQL('sqlite://:memory:')

await sql`
  CREATE TABLE IF NOT EXISTS turns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    direction TEXT,
    distance INTEGER
  )
`

const input = await Bun.file('./day-1/input.txt')
  .text()
  .then(text => text.split('\n'))

for (const line of input) {
  await sql`
    INSERT INTO turns (direction, distance)
    VALUES (${line[0]}, ${Number.parseInt(line.slice(1))})
  `
}

const result_part_1 = await sql`
  WITH RECURSIVE simulation(id, position) AS (
    SELECT 1,
      50 AS position
    UNION ALL
    SELECT t.id + 1,
      CASE
        t.direction
        WHEN 'R' THEN (simulation.position + t.distance) % 100
        WHEN 'L' THEN (simulation.position - t.distance + 100) % 100
      END AS position
    FROM simulation
      JOIN turns t ON t.id = simulation.id
    WHERE t.id <= (
        SELECT max(id)
        FROM turns
      )
  )
  SELECT COUNT(*)
  FROM simulation
    JOIN turns t ON t.id = simulation.id
  WHERE position = 0;
`

console.log(result_part_1)

const result_part_2 = await sql`
  WITH RECURSIVE step AS (
    SELECT 1 AS turn_id,
      0 AS offset,
      50 AS position
    UNION ALL
    SELECT turn_id,
      offset + 1,
      CASE
        t.direction
        WHEN 'R' THEN (position + 1) % 100
        WHEN 'L' THEN (position - 1 + 100) % 100
      END
    FROM step
      JOIN turns t ON t.id = step.turn_id
    WHERE offset < t.distance
    UNION ALL
    SELECT turn_id + 1,
      0,
      position
    FROM step
      JOIN turns t ON t.id = step.turn_id
    WHERE offset = t.distance
      AND turn_id < (
        SELECT max(id)
        FROM turns
      )
  )
  SELECT COUNT(*)
  FROM step
  WHERE position = 0
    AND offset > 0;
`

console.log(result_part_2)
