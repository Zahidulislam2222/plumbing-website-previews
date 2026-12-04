import { fill, type Vars } from './template.ts';

export interface RequestAnswers {
  problem: string;
  location: string;
  urgency: string;
  customer: string;
}

/**
 * Collapses whitespace and cuts visitor input to the configured length. Cuts by code point,
 * so an emoji is never split in half (a lone surrogate makes encodeURIComponent throw).
 */
export function cleanInput(value: string, maxLength: number): string {
  return Array.from(value.replace(/\s+/g, ' ').trim()).slice(0, maxLength).join('').trim();
}

/** Builds the message text the visitor sends to the business. Nothing is sent from this site. */
export function buildRequestMessage(lines: string[], businessVars: Vars, answers: RequestAnswers): string {
  return lines.map((line) => fill(line, { ...businessVars, ...answers })).join('\n');
}
