/** Fills {placeholders} in content strings. Unknown keys are left visible so tests can catch them. */
export type Vars = Record<string, string | number>;

const PLACEHOLDER = /\{(\w+)\}/g;

export function fill(template: string, vars: Vars): string {
  return template.replace(PLACEHOLDER, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match
  );
}

/** Every placeholder name used in a string. */
export function placeholdersIn(template: string): string[] {
  return [...template.matchAll(PLACEHOLDER)].map((m) => m[1]);
}
