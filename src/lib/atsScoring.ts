/**
 * ATS resume scoring utilities.
 * Pure scoring helpers stay side-effect free; only semantic + orchestrator hit the network.
 */

import { env } from "@/lib/env";
import { supabase } from "@/lib/supabase";
import type { AppResume } from "@/types/app-resume";
import { APP_RESUME_SECTION_TYPE } from "./enums/resume";
import { differenceInMonths } from "date-fns";
import { flattenResumeSectionsText } from "@/components/applications/resume-builder/app-resume-utils";

export type {
	ExtractedKeyword,
	KeywordEvidence,
	KeywordMatchResult,
	KeywordPlacement,
	ParseabilityCheck,
	ResumeMetadata,
} from "@/lib/ats-keywords"
export {
	buildKeywordEvidenceIndex,
	extractJDKeywords,
	matchKeywords,
	scoreParseability,
	structuralScore,
} from "@/lib/ats-keywords"
import {
	extractJDKeywords,
	matchKeywords,
	scoreParseability,
	structuralScore,
	type ExtractedKeyword,
	type ResumeMetadata,
} from "@/lib/ats-keywords"


export interface QualificationResult {
  /** 0-100 */
  score: number;
  flags: string[];
}

export interface ATSScoreResult {
  overallScore: number;
  breakdown: {
    keywordMatch: number;
    parseability: number;
    qualifications: number;
  };
  missingKeywords: ExtractedKeyword[];
  suggestions: string[];
}

const WORD_TO_NUM: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
};

function parseNumberToken(token: string): number | null {
  if (!token) return null;
  const cleaned = token.trim().toLowerCase().replace(/\s+/g, " ");
  if (/^a\s+decade$/.test(cleaned)) return 10;
  if (/^(a\s+)?couple(\s+of)?$/.test(cleaned)) return 2;
  if (WORD_TO_NUM[cleaned] != null) return WORD_TO_NUM[cleaned];
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function extractRequiredYears(jdText: string): number | null {
  if (!jdText) return null;

  const text = jdText.replace(/[–—]/g, "-"); // normalize en/em dash to hyphen

  const wordNums = Object.keys(WORD_TO_NUM).join("|");
  const numToken = `(\\d+(?:\\.\\d+)?|${wordNums})`;
  const yearsWord = `(?:years?|yrs?)`;
  // allow up to 3 filler words between "of" and "experience" (e.g. "related", "hands-on")
  const filler = `(?:of\\s+)?(?:[\\w-]+\\s+){0,3}?`;
  const expWord = `(?:experience|exp\\b)`;

  const patterns: RegExp[] = [
    // "3-5 years", "3 to 5 years", "5-7 yrs" -> takes lower bound
    new RegExp(
      `${numToken}\\s*(?:-|to)\\s*${numToken}\\+?\\s*${yearsWord}`,
      "i",
    ),
    // "minimum of 2+ years", "at least 5 years", "over 5 years", "more than 5 years"
    new RegExp(
      `(?:minimum|at least|over|more than)\\s+(?:of\\s+)?${numToken}\\+?\\s*${yearsWord}`,
      "i",
    ),
    // "5+ years", "10+ yrs" (with or without "experience" nearby)
    new RegExp(`${numToken}\\s*\\+\\s*${yearsWord}`, "i"),
    // "5 years of related experience", "three years experience"
    new RegExp(`${numToken}\\+?\\s*${yearsWord}\\s+${filler}${expWord}`, "i"),
    // "a decade of experience", "a couple of years"
    new RegExp(
      `(a\\s+decade|a\\s+couple(?:\\s+of)?)\\s+(?:of\\s+)?${yearsWord}?\\s*(?:of\\s+)?${expWord}?`,
      "i",
    ),
  ];

  let best: { index: number; value: number } | null = null;

  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (!match?.[1]) continue;
    const value = parseNumberToken(match[1]);
    if (value == null) continue;
    if (best === null || match.index < best.index) {
      best = { index: match.index, value };
    }
  }

  return best ? best.value : null;
}
type DegreeLevel =
	| "PhD"
	| "Master's"
	| "Bachelor's"
	| "Associate's"
	| "High School"

/** Highest education first (index 0 = strongest). */
const DEGREE_LEVEL_ORDER: DegreeLevel[] = [
	"PhD",
	"Master's",
	"Bachelor's",
	"Associate's",
	"High School",
]

interface DegreePatternSet {
	level: DegreeLevel
	safe: RegExp[]
	ambiguous: RegExp[]
}

const DEGREE_PATTERNS: DegreePatternSet[] = [
	{
		level: "PhD",
		safe: [
			/\bph\.?\s?d\.?s?\b/i,
			/\bdoctorate\b/i,
			/\bdoctoral\s+degree\b/i,
			/\bterminal\s+degree\b/i,
		],
		ambiguous: [],
	},
	{
		level: "Master's",
		safe: [
			/\bmaster'?s\b/i,
			/\bmasters\b/i,
			/\bmaster\s+(?:of|degree)\b/i,
			/\bmba\b/i,
			/\bm\.?eng\.?\b/i,
			/\bgraduate\s+degree\b/i,
			/\badvanced\s+degree\b/i,
		],
		ambiguous: [/\bm\.?s\.?c?\.?\b/i, /\bm\.?a\.?\b/i],
	},
	{
		level: "Bachelor's",
		safe: [
			/\bbachelor'?s\b/i,
			/\bbachelors\b/i,
			/\bbachelor\s+(?:of|degree)\b/i,
			/\bundergraduate\s+degree\b/i,
			/\b4[\s-]year\s+degree\b/i,
			/\bfour[\s-]year\s+degree\b/i,
		],
		ambiguous: [
			/\bb\.?s\.?c?\.?\b/i,
			/\bb\.?a\.?\b/i,
			/\bb\.?eng\.?\b/i,
		],
	},
	{
		level: "Associate's",
		safe: [
			/\bassociate'?s\b/i,
			/\bassociates\b/i,
			/\bassociate\s+(?:of|degree)\b/i,
			/\b2[\s-]year\s+degree\b/i,
			/\btwo[\s-]year\s+degree\b/i,
		],
		ambiguous: [/\ba\.?a\.?\b/i, /\ba\.?s\.?\b/i],
	},
	{
		level: "High School",
		safe: [
			/\bhigh\s+school\s+diploma\b/i,
			/\bged\b/i,
			/\bsecondary\s+school\s+diploma\b/i,
		],
		ambiguous: [],
	},
]

// Words that make a bare "diploma" mean *high school* level rather than
// a post-secondary/college/technical diploma (Associate's-equivalent).
const HIGH_SCHOOL_DIPLOMA_CONTEXT =
	/\bhigh\s*school\b|\bsecondary\s*school\b|\bged\b|\bhs\s+diploma\b/i

function classifyDiplomaSentence(sentence: string): DegreeLevel {
	return HIGH_SCHOOL_DIPLOMA_CONTEXT.test(sentence)
		? "High School"
		: "Associate's"
}

function normalizeJdText(jdText: string): string {
	return jdText
		.replace(/[\u2018\u2019\u02BC]/g, "'") // curly single quotes -> straight
		.replace(/[\u201C\u201D]/g, '"') // curly double quotes -> straight
		.replace(/[\u2013\u2014]/g, "-") // en/em dash -> hyphen
		.replace(/\u00A0/g, " ") // non-breaking space -> regular space
}

function degreeRank(level: DegreeLevel): number {
	return DEGREE_LEVEL_ORDER.indexOf(level)
}

function highestDegreeLevel(
	levels: Iterable<DegreeLevel>,
): DegreeLevel | null {
	let best: DegreeLevel | null = null
	for (const level of levels) {
		if (best === null || degreeRank(level) < degreeRank(best)) {
			best = level
		}
	}
	return best
}

/**
 * Map free-form education text (JD or resume) to a canonical degree level.
 * Patterns are case-insensitive; punctuation is normalized first.
 */
function classifyDegreeText(
	rawText: string,
	options: { allowAmbiguousWithoutContext?: boolean } = {},
): DegreeLevel | null {
	const text = normalizeJdText(rawText).trim()
	if (!text) return null

	const allowAmbiguousWithoutContext =
		options.allowAmbiguousWithoutContext ?? false

	// Patterns are ordered highest → lowest; first hit wins.
	for (const { level, safe, ambiguous } of DEGREE_PATTERNS) {
		if (safe.some((pattern) => pattern.test(text))) return level
		if (ambiguous.length === 0) continue
		const hasContext = /\bdegree\b|\bdiploma\b/i.test(text)
		if (
			ambiguous.some((pattern) => pattern.test(text)) &&
			(hasContext || allowAmbiguousWithoutContext)
		) {
			return level
		}
	}

	if (/\bdiploma\b/i.test(text)) {
		return classifyDiplomaSentence(text)
	}

	return null
}

/**
 * Extract the single highest degree requirement from a JD.
 * e.g. "Bachelor's or Master's" → "Master's"
 */
function extractDegreeRequirements(jdText: string): DegreeLevel | null {
	if (!jdText) return null

	const text = normalizeJdText(jdText)
	const sentences = text.split(/(?<=[.!?\n])\s*/)
	const found = new Set<DegreeLevel>()

	for (const { level, safe, ambiguous } of DEGREE_PATTERNS) {
		if (safe.some((pattern) => pattern.test(text))) {
			found.add(level)
			continue
		}
		if (ambiguous.length === 0) continue
		for (const sentence of sentences) {
			const hasContext = /\bdegree\b|\bdiploma\b/i.test(sentence)
			if (
				hasContext &&
				ambiguous.some((pattern) => pattern.test(sentence))
			) {
				found.add(level)
				break
			}
		}
	}

	// Bare "diploma" → High School or Associate's from surrounding words.
	for (const sentence of sentences) {
		if (!/\bdiploma\b/i.test(sentence)) continue
		found.add(classifyDiplomaSentence(sentence))
	}

	return highestDegreeLevel(found)
}

/**
 * Score years-of-experience and degree requirements against the resume.
 */
export function scoreQualifications(
  jdText: string,
  appResume: AppResume,
): QualificationResult {
  let score = 100;
  const flags: string[] = [];

  const requiredYears = extractRequiredYears(jdText);
  if (requiredYears !== null) {
    const experienceSection = appResume.sections.find(
      (section) => section.section_type === APP_RESUME_SECTION_TYPE.EXPERIENCE,
    );
    if (experienceSection) {
		const candidateWorkRanges = experienceSection.blocks.map((block) => {
			const content = block.content_json;
			if (block.block_type === "job_entry" && "start_date" in content && "end_date" in content) {
				const startDate = content.start_date ? new Date(content.start_date) : new Date();
				const endDate = content.end_date ? new Date(content.end_date) : new Date();
				return {
					startDate,
					endDate,
					differenceInMonths: differenceInMonths(endDate, startDate),
				};
			}
			return null
		}).filter((range) => range !== null);
      const candidateTotalMonths = candidateWorkRanges.reduce((sum, range) => sum + range.differenceInMonths, 0);
	  const candidateYears = Math.floor(candidateTotalMonths / 12);
      const gap = requiredYears - candidateYears;
      if (gap > 0) {
        const penalty = Math.min(30, Math.ceil(gap) * 10);
        score -= penalty;
        flags.push(
          `Job asks for ~${requiredYears} years; resume shows ~${candidateYears.toFixed(1)} years (−${penalty}).`,
        );
      }
    }
  }

  const requiredDegree = extractDegreeRequirements(jdText)
  if (requiredDegree) {
	const educationSection = appResume.sections.find(
		(section) =>
			section.section_type === APP_RESUME_SECTION_TYPE.EDUCATION,
	)
	const candidateLevels: DegreeLevel[] = []
	if (educationSection) {
		for (const block of educationSection.blocks) {
			const content = block.content_json
			if (
				block.block_type !== "education_entry" ||
				!("degree" in content) ||
				typeof content.degree !== "string"
			) {
				continue
			}
			const level = classifyDegreeText(content.degree, {
				allowAmbiguousWithoutContext: true,
			})
			if (level) candidateLevels.push(level)
		}
	}

	const candidateDegree = highestDegreeLevel(candidateLevels)
	const meetsRequirement =
		candidateDegree !== null &&
		degreeRank(candidateDegree) <= degreeRank(requiredDegree)

	if (!meetsRequirement) {
		const gap = candidateDegree
			? degreeRank(candidateDegree) - degreeRank(requiredDegree)
			: DEGREE_LEVEL_ORDER.length
		const penalty = Math.min(30, Math.max(10, gap * 10))
		score -= penalty
		const candidateLabel = candidateDegree ?? "none detected"
		flags.push(
			`Job asks for ${requiredDegree}+; resume shows ${candidateLabel} (−${penalty}).`,
		)
	}
  }

  return {
    score: clampScore(score),
    flags,
  };
}

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/**
 * Combine component scores into a weighted overall ATS score payload.
 */
export function computeOverallScore(
  keywordMatch: number,
  parseability: number,
  qualifications: number,
  missingKeywords: ExtractedKeyword[] = [],
): ATSScoreResult {
  const overallScore = Math.round(
    keywordMatch * 0.45 +
      parseability * 0.2 +
      qualifications * 0.15,
  );

  const suggestions = [...missingKeywords]
    .sort((left, right) => right.weight - left.weight)
    .slice(0, 5)
    .map((keyword) => {
      const section = keyword.isRequired ? "required" : "preferred";
      return `Add '${keyword.term}' — appears ${keyword.frequency}x in the job description's ${section} section`;
    });

  return {
    overallScore: clampScore(overallScore),
    breakdown: {
      keywordMatch: clampScore(keywordMatch),
      parseability: clampScore(parseability),
      qualifications: clampScore(qualifications),
    },
    missingKeywords,
    suggestions,
  };
}

interface SemanticScoreResponse {
  score?: number;
  error?: string;
}

/**
 * Ask the resume-generation edge function for a semantic alignment score.
 * Falls back to 50 on any network/parse failure so the gauge still renders.
 */
export async function getSemanticSimilarity(
  jdText: string,
  resumeText: string,
): Promise<number> {
  try {
    const { data, error } =
      await supabase.functions.invoke<SemanticScoreResponse>(
        "generate-resume",
        {
          body: {
            mode: "ats_semantic_score",
            jdText,
            resumeText,
            prompt:
              'Compare the job description requirements to the resume bullets and return JSON only: { "score": number } where score is 0-100 semantic alignment.',
          },
          headers: env.xsecretkey
            ? {
                "X-Secret-Key": env.xsecretkey,
              }
            : undefined,
        },
      );

    if (error) {
      console.warn(
        "ATS semantic similarity call failed; using fallback 50.",
        error,
      );
      return 50;
    }

    const rawScore = data?.score;
    if (typeof rawScore !== "number" || !Number.isFinite(rawScore)) {
      console.warn(
        "ATS semantic similarity returned invalid payload; using fallback 50.",
        data,
      );
      return 50;
    }

    return clampScore(rawScore);
  } catch (error) {
    console.warn(
      "ATS semantic similarity unexpected error; using fallback 50.",
      error,
    );
    return 50;
  }
}

/**
 * Orchestrate keyword, parseability, qualifications, and semantic scoring.
 */
export async function calculateATSScore(
  jdText: string,
  appResume: AppResume,
  resumeMetadata?: ResumeMetadata,
): Promise<ATSScoreResult> {
	const resumeText = flattenResumeSectionsText(appResume.sections);
  const jdKeywords = extractJDKeywords(jdText);
  const qualifications = scoreQualifications(jdText, appResume);
  const keywordResult = matchKeywords(jdKeywords, resumeText, appResume);
  const parseabilityChecks = scoreParseability(resumeText, resumeMetadata);
  const parseability = structuralScore(parseabilityChecks);

  const score = computeOverallScore(
    keywordResult.subscore,
    parseability,
    qualifications.score,
    keywordResult.missingKeywords,
  );

  return score
}
