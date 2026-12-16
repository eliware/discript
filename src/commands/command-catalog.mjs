import { COMMANDS, ALIASES } from "./values.mjs";

export default function commandCatalog() {
  const aliasesByCanonical = new Map();
  for (const [alias, canonical] of ALIASES) {
    if (!aliasesByCanonical.has(canonical)) aliasesByCanonical.set(canonical, []);
    aliasesByCanonical.get(canonical).push(alias);
  }
  return COMMANDS.map((name) => ({
    name,
    aliases: aliasesByCanonical.get(name.split(" ")[0]) ?? [],
  }));
}
