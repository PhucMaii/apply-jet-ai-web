/** Categories from STEP 1 in redditReply.ts — keep in sync with the prompt. */

export const REDDIT_POST_CATEGORIES = [
  "asking_advice",
  "resume_review",
  "decision_help",
  "scam_check",
  "rant",
  "distress",
  "rejection_story",
  "success_story",
  "discussion",
  "humor",
  "news_reaction",
  "self_promo",
  "other",
] as const;

export type RedditPostCategory = (typeof REDDIT_POST_CATEGORIES)[number];

/** Categories where an ApplyJet mention is allowed by the playbook. */
export const APPLYJET_MENTION_CATEGORIES = new Set<RedditPostCategory>([
  "asking_advice",
  "resume_review",
  "scam_check",
  "discussion",
]);
