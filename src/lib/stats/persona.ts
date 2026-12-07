import { PERSONA_RULES, type PersonaInput, type PersonaRule } from "./personaRules";
import type { Persona } from "./types";

export function persona(
  input: PersonaInput,
  rules: readonly PersonaRule[] = PERSONA_RULES,
): Persona {
  const matched = rules.filter((r) => r.matches(input));
  const winner = matched[0] ?? rules.at(-1);
  if (!winner) throw new Error("Persona rules must not be empty");
  const { id, name, emoji, rarity, tagline } = winner;
  return {
    id,
    name,
    emoji,
    rarity,
    tagline,
    alsoQualifiesFor: winner.exclusive
      ? []
      : matched
          .slice(1)
          .filter((r) => r !== rules.at(-1))
          .map((r) => r.id),
  };
}
