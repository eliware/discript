import editDistance from "./edit-distance.mjs";
import { COMMANDS } from "./values.mjs";

export default function suggestCommands(input, limit = 3) {
  const query = String(input).toLowerCase();
  return COMMANDS.map((name) => ({ name, distance: editDistance(query, name) }))
    .sort((left, right) => left.distance - right.distance || left.name.localeCompare(right.name))
    .filter((candidate) => candidate.distance <= Math.max(3, Math.ceil(query.length / 3)))
    .slice(0, limit)
    .map((candidate) => candidate.name);
}
