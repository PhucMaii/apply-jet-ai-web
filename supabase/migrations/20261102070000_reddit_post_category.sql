-- Classifier category from draft-reply (STEP 1), stored on the fetched post.

alter table public.reddit_posts
	add column if not exists post_category text;

alter table public.reddit_posts
	drop constraint if exists reddit_posts_post_category_check;

alter table public.reddit_posts
	add constraint reddit_posts_post_category_check
	check (
		post_category is null
		or post_category in (
			'asking_advice',
			'resume_review',
			'decision_help',
			'scam_check',
			'rant',
			'distress',
			'rejection_story',
			'success_story',
			'discussion',
			'humor',
			'news_reaction',
			'self_promo',
			'other'
		)
	);

comment on column public.reddit_posts.post_category is
	'AI classifier category from draft-reply (asking_advice, rant, …)';

create index if not exists reddit_posts_post_category_idx
	on public.reddit_posts (post_category)
	where post_category is not null;

-- Store the same categories on draft rows (was legacy post_intent values).
update public.reddit_reply
set post_intent = case post_intent
	when 'question' then 'asking_advice'
	when 'seeking_feedback' then 'resume_review'
	when 'venting' then 'rant'
	when 'sharing_win' then 'success_story'
	else post_intent
end
where post_intent in (
	'question',
	'seeking_feedback',
	'venting',
	'sharing_win'
);

alter table public.reddit_reply
	drop constraint if exists reddit_reply_post_intent_check;

alter table public.reddit_reply
	add constraint reddit_reply_post_intent_check
	check (
		post_intent in (
			'asking_advice',
			'resume_review',
			'decision_help',
			'scam_check',
			'rant',
			'distress',
			'rejection_story',
			'success_story',
			'discussion',
			'humor',
			'news_reaction',
			'self_promo',
			'other'
		)
	);
