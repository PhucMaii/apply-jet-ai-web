/**
 * Curated skills dictionary with canonical names and aliases.
 * Easy to expand: add entries to SKILL_DICTIONARY or merge custom maps.
 */

import { SKILL_ENTRIES } from "../../../supabase/functions/_shared/job-data/skill-entries.ts";
import type { SkillDictionaryEntry } from "./type";

const ENTRIES: SkillDictionaryEntry[] = SKILL_ENTRIES;
/** Map: lowercase alias -> { canonical, category }. */
let aliasMap: any = null;
/** Map: lowercase canonical -> category. */
let canonicalCategoryMap: any = null;
function buildMaps() {
  if (aliasMap !== null)
      return;
  aliasMap = new Map();
  canonicalCategoryMap = new Map();
  for (const entry of ENTRIES) {
      canonicalCategoryMap.set(entry.canonical.toLowerCase(), entry.category);
      aliasMap.set(entry.canonical.toLowerCase(), {
          canonical: entry.canonical,
          category: entry.category
      });
      for (const a of entry.aliases) {
          const key = a.toLowerCase().trim();
          if (!aliasMap.has(key)) {
              aliasMap.set(key, {
                  canonical: entry.canonical,
                  category: entry.category
              });
          }
      }
  }
}
/**
* Look up a phrase in the dictionary. Returns canonical + category if found.
*/
export function lookupSkill(phrase: string) {
  buildMaps();
  const key = phrase.toLowerCase().trim();
  return aliasMap.get(key) ?? null;
}
/**
* Get category for a canonical skill name.
*/
export function getCategoryForCanonical(canonical: string) {
  buildMaps();
  return canonicalCategoryMap.get(canonical.toLowerCase());
}
/**
* Return all dictionary entries (for expansion / testing).
*/
export function getSkillDictionary() {
  return [...ENTRIES];
}
/**
* Add or merge custom entries. Call before first extraction.
*/
export function extendDictionary(entries: SkillDictionaryEntry[]) {
  ENTRIES.push(...entries);
  aliasMap = new Map();
  canonicalCategoryMap = new Map();
}