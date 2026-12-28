export const MARKETING_LOGIN_HREF = '/login';
export const MARKETING_REGISTER_HREF = '/register';
export const MARKETING_TERMS_HREF = '/terms';
export const MARKETING_PRIVACY_HREF = '/privacy';

export const MARKETING_SEO = {
  title: 'blOb — Make good on your goals.',
  description:
    'blOb turns personal goals into shared skill-based challenges. Create, compete, check in, and celebrate progress together.',
  canonical: 'https://blob.mobi/',
} as const;

export const MARKETING_CATEGORIES = {
  fitness: {
    title: 'The 7-day movement club',
    desc: 'Move for 30 minutes each day, at your own pace. Submit your daily proof and keep each other accountable.',
    duration: '7 days',
    task: '30 minutes of movement',
    format: 'Consistency',
    formatDetail: 'Daily check-in · 6 of 7 days',
  },
  sports: {
    title: 'The practice crew',
    desc: 'Practice your sport for 20 minutes every day. Share a clip or photo of your session as proof.',
    duration: '7 days',
    task: '20 minutes of practice',
    format: 'Consistency',
    formatDetail: 'Daily check-in · 5 of 7 days',
  },
  creative: {
    title: 'Make something every day',
    desc: 'Draw, write, or create, then log the work. Different activities can score differently on a shared points board.',
    duration: '14 days',
    task: 'A creative session with proof',
    format: 'Points',
    formatDetail: 'Activity + quantity → points',
  },
  learning: {
    title: 'Learn a little daily',
    desc: 'Study a subject you care about and log what you finished. An honor log with clear scoring rules keeps the board honest.',
    duration: '10 days',
    task: 'A study session and a short note',
    format: 'Honor log',
    formatDetail: 'Logged sessions with scoring rules',
  },
  reading: {
    title: 'The reading goal',
    desc: 'Read toward a shared page target. Each check-in adds to the total until the goal is met.',
    duration: '14 days',
    task: 'Pages read toward the goal',
    format: 'Cumulative',
    formatDetail: 'Quantity toward a target',
  },
  productivity: {
    title: 'One focused hour',
    desc: 'Spend focused time on a meaningful task. Log the session and let the scoring rules turn the work into points.',
    duration: '7 days',
    task: 'One focused work session',
    format: 'Points',
    formatDetail: 'Comparable scoring',
  },
  gaming: {
    title: 'Practice makes progress',
    desc: 'Complete a skill practice session. Score your own progress, not outcomes based on chance.',
    duration: '7 days',
    task: 'A daily skill practice session',
    format: 'Points',
    formatDetail: 'Practice logged as points',
  },
  other: {
    title: 'Your own distance goal',
    desc: 'Set a measurable target, such as miles or another quantity, and log progress until the goal is reached.',
    duration: '14 days',
    task: 'Logged quantity toward the target',
    format: 'Distance / goal',
    formatDetail: 'Logged quantity toward a target',
  },
} as const;

export type MarketingCategory = keyof typeof MARKETING_CATEGORIES;

export const MARKETING_CATEGORY_ORDER: MarketingCategory[] = [
  'fitness',
  'sports',
  'creative',
  'learning',
  'reading',
  'productivity',
  'gaming',
  'other',
];

export const MARKETING_FAQ = [
  {
    q: 'What kinds of challenges can I create?',
    a: 'Any contest of your own personal effort and skill. Formats already in blOb include consistency check-ins, points and comparable scoring, cumulative quantity, distance or goal targets, and honor logs with scoring rules. The task and proof requirements must be clear.',
  },
  {
    q: 'Do I have to spend money to participate?',
    a: 'No. You can explore social features and free challenges. Other challenges may use in-app Coins or offer eligible host-funded cash prizes. Review the displayed entry fee, prize and refund rules before joining.',
  },
  {
    q: 'How do I earn money or rewards?',
    a: 'Qualify for a prize by meeting the rules of an eligible challenge. Some consistency formats share the prize among qualifying finishers. Cash prizes are subject to eligibility, location, verification and payout terms. Earnings are not guaranteed.',
  },
  {
    q: 'What are Weekly and Monthly Official challenges?',
    a: 'These are recurring challenges organized by blOb. Weekly challenges give you a focused goal for the week; Monthly challenges give you a longer period to work toward a goal. User-created challenges can use other formats. Review each challenge’s schedule, proof requirements, prize rules and eligibility before joining.',
  },
  {
    q: 'How do check-ins work?',
    a: 'Follow the challenge task and proof requirements. Use Begin, Continue and Submit when the challenge requires staged evidence. A submitted check-in counts toward your progress according to the rules.',
  },
  {
    q: 'Can I create a private challenge?',
    a: "Yes. Invite the people you want to compete with. Private corporate challenge conversations and check-ins stay in that challenge's private space and cannot be shared to the main feed.",
  },
  {
    q: 'Where can I use blOb?',
    a: 'Basic social and free challenge features are intended to be more widely available. Some paid or prize-based challenges may be restricted by location or eligibility. Precise location is not required for basic use.',
  },
] as const;

export const MARKETING_PROGRESS = {
  kicker: 'YOUR PROGRESS',
  headline: 'Your effort, in one place.',
  body: 'blOb is also a private progress surface. See the work you have already done, without turning it into a public scoreboard.',
  privacy:
    'The dashboard is private to you. Body metrics never appear on a public profile. Health data stays on your device until you choose to attach it.',
  sampleLabel: 'Illustrative example',
  sampleName: 'Sam',
  sampleHandle: '@sample',
  workoutPrompt: 'I see a 32:14 Outdoor Walk.',
} as const;

export const MARKETING_BANNED_MONEY = [
  '$5',
  '$10',
  '$20',
  'prize pool of',
  'you will earn $',
  'cash out',
] as const;

export function marketingCopyBlob(): string {
  return [
    MARKETING_SEO.title,
    MARKETING_SEO.description,
    ...Object.values(MARKETING_CATEGORIES).flatMap((row) => [
      row.title,
      row.desc,
      row.duration,
      row.task,
      row.format,
      row.formatDetail,
    ]),
    ...MARKETING_FAQ.flatMap((row) => [row.q, row.a]),
    ...Object.values(MARKETING_PROGRESS),
  ].join('\n');
}

export function categoryDayCount(duration: string): number {
  const match = duration.match(/(\d+)/);
  return match ? Number(match[1]) : 7;
}
