import type { CheckinProofStats } from '@/lib/checkin/proofStats';
import type { CounterMetricRow, CounterRow } from '@/lib/counter/types';
import type { WorkoutRoute } from '@/lib/health/route';
import type {
  LiftCustomExerciseRow,
  LiftSessionExerciseRow,
  LiftSessionRow,
  LiftSetRow,
} from '@/lib/lift/types';
import type { PostAudience } from '@/lib/postAudience';
import type {
  Conversation,
  ConversationMember,
  FeedEvent,
  Follow,
  Friendship,
  Message,
  Reel,
  ReelTag,
  Story,
  StoryComment,
  StoryReaction,
  StoryView,
} from '@/types/social';

export type {
  Conversation,
  ConversationMember,
  FeedEvent,
  FeedEventType,
  FeedEventVisibility,
  Follow,
  Friendship,
  FriendshipStatus,
  Message,
  Reel,
  ReelTag,
  Story,
  StoryComment,
  StoryReaction,
  StoryReactionType,
  StoryView,
} from '@/types/social';

export type {
  LiftCustomExerciseRow,
  LiftExerciseDraft,
  LiftSessionDraft,
  LiftSessionExerciseRow,
  LiftSessionRow,
  LiftSessionSummary,
  LiftSetDraft,
  LiftSetKind,
  LiftSetRow,
} from '@/lib/lift/types';

export type {
  ActivityConfig,
  ActivityMultiplierConfig,
  ActivityQualifier,
  ActivityQualifiersConfig,
  ComparablePointsConfig,
  LogChoiceField,
  LogInputKind,
  LogTextField,
  ScoreWindow,
  ScoringMethod,
} from '@/lib/comparablePoints';
export type { ScoringIconKey } from '@/lib/scoringIcons';

export type WeightUnit = 'kg' | 'lb';

export type FitnessExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type FitnessPrimaryGoal = 'strength' | 'endurance' | 'fat_loss' | 'general' | 'competition';
export type FitnessUnitSystem = 'imperial' | 'metric';

export type LastDoneBucket = 'lt_30d' | '3m' | '6m' | '1y' | '2y' | '5y' | 'gt_5y';

export type FitnessSport = {
  name: string;
  last_done: LastDoneBucket;
};

/** Private jsonb on profiles. Used for matching and placement. */
export type FitnessProfile = {
  experience_level: FitnessExperienceLevel;
  primary_goal: FitnessPrimaryGoal;
  primary_goals?: FitnessPrimaryGoal[];
  training_days_per_week: number;
  sports: FitnessSport[];
  last_mile_run: string | 'never';
  limitations: string[];
  limitations_notes: string;
  preferred_units: FitnessUnitSystem;
  equipment_access: string[];
};

export type ChallengeStatus =
  | 'draft'
  | 'upcoming'
  | 'open'
  | 'starting'
  | 'in_progress'
  | 'filling'
  | 'arming'
  | 'live'
  | 'ended'
  | 'settling'
  | 'judging'
  | 'distributing'
  | 'settled'
  | 'cancelled_underfilled'
  | 'cancelled';

export type ParticipantStatus =
  | 'joined'
  | 'active'
  | 'eliminated'
  | 'completed'
  | 'failed'
  | 'withdrawn'
  | 'refunded_pre_start'
  | 'missed';

export type LiveMute = 'all' | 'mentions' | 'off';

export type SubmissionStatus = 'pending_review' | 'approved' | 'rejected';

export type ProofType =
  | 'pre_selfie'
  | 'post_selfie'
  | 'hr_monitor'
  | 'workout_card'
  | 'photo'
  | 'screenshot'
  | 'text_note'
  | 'link'
  | 'video'
  | 'distance'
  | 'location';

export type ChallengeCategory =
  | 'fitness'
  | 'sports'
  | 'productivity'
  | 'education'
  | 'creative'
  | 'reading'
  | 'gaming'
  | 'other';

export type ChallengeKind = 'consistency' | 'points' | 'cumulative';

export type ChallengeFrequency = 'daily' | 'weekly' | 'monthly' | 'once' | '3x_week' | 'custom';

export type ChallengeVisibility = 'public' | 'unlisted' | 'private' | 'friends' | 'invite';
export type ChallengeDiscoverability = 'invite_only' | 'friends_of_friends';
export type PrivacyMode = 'public' | 'private' | 'private_corporate';

export type SimpleProofType = 'photo' | 'video' | 'check_in' | 'checkin' | 'honor' | 'hr' | 'distance' | 'location';

export type ChallengeFormat = 'consistency' | 'points' | 'lms' | 'cumulative';

export type CumulativeMetric = 'distance_m' | 'count';

export type CumulativeWindow = 'challenge' | 'week' | 'day';

export type ProofReview = 'auto' | 'host';

export type PayoutMode = 'even_split_remaining' | 'winner_take_all' | 'top_places';

export type PrizeStructure = 'winner_take_all' | 'equal_split' | 'top_places';

export type TopPlacesMode = 'percent' | 'count';

export type TopPlacesDistribution = 'even' | 'scaled';

export type FundingModel = 'creator' | 'hybrid' | 'participants';

export type WalletCurrency = 'coins' | 'bucks';

export type AppErrorRow = {
  id: string;
  user_id: string | null;
  route: string | null;
  code: string | null;
  message: string | null;
  payload: Record<string, unknown> | null;
  created_at: string;
};

export type BugReportRow = {
  id: string;
  user_id: string | null;
  route: string | null;
  message: string | null;
  image_path: string | null;
  meta: Record<string, unknown> | null;
  created_at: string;
};

export type ChallengeLane = 'coins' | 'private' | 'official';

export type ProfileBadgeTone = 'gold' | 'green' | 'teal' | 'charcoal' | 'mint';

export interface BadgeDefinition {
  key: string;
  name: string;
  description: string;
  icon: string;
  tone: string;
  coin_reward: number;
  metric: string;
  threshold: number;
  tier: number;
  sort_order: number;
}

export interface UserBadge {
  user_id: string;
  badge_key: string;
  earned_at: string;
  coin_reward: number;
  title?: string | null;
  awarded_at?: string | null;
}

export interface WalletLedgerEntry {
  id: string;
  user_id: string | null;
  challenge_id?: string | null;
  challenge_title?: string | null;
  currency: WalletCurrency | string;
  amount: number;
  entry_type?: string;
  balance_after?: number | null;
  metadata?: Record<string, unknown>;
  reason?: string | null;
  ref_type?: string | null;
  ref_id?: string | null;
  created_at: string;
}

export type ReactionType =
  | 'like'
  | 'love'
  | 'care'
  | 'fire'
  | 'sad'
  | 'laugh'
  | 'rofl'
  | 'shock'
  | 'applause'
  | 'praise';

export interface ProofRequirement {
  type: ProofType;
  required: boolean;
}

export type ChallengeProofMethod = 'photo' | 'video' | 'checkin' | 'honor' | 'hr' | 'distance' | 'location';

export interface ChallengeProof {
  id: string;
  name: string;
  method: ChallengeProofMethod;
  minutes?: number;
  distance_meters?: number;
  place?: {
    place_id?: string | null;
    label: string;
    lat?: number | null;
    lng?: number | null;
    radius_m: number;
  } | null;
}

export interface ChallengeProofPart {
  method: ChallengeProofMethod;
  url?: string | null;
  text?: string | null;
  healthWorkoutId?: string | null;
  health?: {
    startedAt?: string;
    endedAt?: string;
    durationSec?: number;
    activityType: string;
    sourceName: string;
    avgHrBpm?: number;
    maxHrBpm?: number;
    activeEnergyKcal?: number;
    distanceMeters?: number;
  } | null;
  distanceMeters?: number | null;
  place_id?: string | null;
  label?: string | null;
  radius_m?: number | null;
  in_fence?: boolean;
  accuracy_m?: number | null;
  submitted_at?: string | null;
}

export interface ChallengeTask {
  id: string;
  title: string;
  points: number;
  proof_required: boolean;
  proof_types?: string[];
  once?: boolean;
  frequency?: string;
  custom_checkins?: number;
  custom_period?: string;
}

/** Extends auth.users. Credits are owner-private. */
export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  cover_url?: string | null;
  bio: string | null;
  height_cm: number | null;
  current_weight: number | null;
  goal_weight: number | null;
  weight_unit: WeightUnit;
  gender?: 'male' | 'female' | null;
  body_fat_pct?: number | null;
  body_metrics_completed_at?: string | null;
  fitness_profile?: FitnessProfile | null;
  typical_weekly_workout_frequency: number | null;
  primary_activities: string[];
  skill_tags: string[];
  show_fitness_stats_publicly: boolean;
  credits: number;
  coins: number;
  bucks: number;
  last_shown_coin_balance?: number | null;
  last_shown_bucks_balance?: number | null;
  timezone?: string | null;
  motivation_tone?: 'gentle' | 'neutral' | 'honest' | null;
  encouragement_tone?: 'gentle' | 'neutral' | 'honest' | null;
  is_official?: boolean;
  is_admin?: boolean;
  is_creator?: boolean;
  allow_profile_posts?: boolean;
  profile_visibility?: 'public' | 'friends' | string | null;
  default_post_audience?: 'public' | 'friends' | string | null;
  mute_mentions?: boolean;
  checkin_share_home?: boolean;
  checkin_share_wave?: boolean;
  tos_accepted_at?: string | null;
  privacy_accepted_at?: string | null;
  skill_attestation_at?: string | null;
  tos_version?: string | null;
  privacy_version?: string | null;
  tutorial_completed_at?: string | null;
  /** Set when she taps Don’t show again. Coaches stay off and Live does not jump. */
  tour_dismissed_at?: string | null;
  /** First-seen coaches: home-live-pills, challenge-live, lift. Not the Home first-run tour. */
  contextual_tours_seen?: string[] | null;
  create_tour_opt_out_at?: string | null;
  official_pitch_dismissed_challenge_id?: string | null;
  /** Set when they leave Official Coin. Backfill never forces them back. */
  official_coin_opted_out_at?: string | null;
  date_of_birth?: string | null;
  interests_prompted_at?: string | null;
  interests_dismissed_home_at?: string | null;
  interests_skipped_all_at?: string | null;
  interests_nudge_at?: string | null;
  /** PRIVATE USPS region. Ops/eligibility only — not a public badge. */
  declared_region?: string | null;
  /** PRIVATE mailing region. Same codes as declared_region; never on the public profile. */
  home_state?: string | null;
  /** PRIVATE payout mailing. Read via get_my_profile(); never on the public profile. */
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  postal_code?: string | null;
  country?: string | null;
  last_precise_region?: string | null;
  last_precise_at?: string | null;
  /** PRIVATE. Read via get_my_profile(). Never on the public profile. */
  phone?: string | null;
  challenge_credit_granted_at?: string | null;
  challenge_credit_cents?: number | null;
  teacher_camera_ready_at?: string | null;
  teacher_hr_source?: 'health' | 'upload' | null;
  created_at: string;
  updated_at: string;
}

export interface GeoDecision {
  id: string;
  user_id: string;
  action: string;
  challenge_id: string | null;
  declared_region: string | null;
  precise_region: string | null;
  ip_region: string | null;
  effective_bucket: string;
  allowed: boolean;
  reason: string;
  created_at: string;
}

export interface PublicProfile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  cover_url?: string | null;
  bio: string | null;
  skill_tags: string[];
  primary_activities: string[];
  show_fitness_stats_publicly: boolean;
  is_official?: boolean;
  is_creator?: boolean;
  allow_profile_posts?: boolean;
  profile_visibility?: 'public' | 'friends' | string | null;
  created_at: string;
  height_cm: number | null;
  current_weight: number | null;
  goal_weight: number | null;
  weight_unit: WeightUnit | null;
  typical_weekly_workout_frequency: number | null;
}

export interface Challenge {
  id: string;
  title: string;
  description: string | null;
  rules: string | null;
  is_official: boolean;
  is_teacher_3day?: boolean;
  teacher_kind?: 'template' | 'instance' | string | null;
  /** Attached by accept_callout. Money stays on the callout RPCs. */
  is_callout?: boolean;
  created_by: string | null;
  buy_in_amount: number;
  days_required: number;
  min_minutes: number;
  proof_requirements: ProofRequirement[];
  proofs?: ChallengeProof[];
  target_count: number;
  frequency: ChallengeFrequency | string | null;
  tasks: ChallengeTask[];
  status: ChallengeStatus;
  starts_at: string;
  ends_at: string | null;
  prize_pool: number;
  /** Original pot from challenge_settlements after settle. Live cards ignore this. */
  settled_prize_pool?: number | null;
  prize_structure: PrizeStructure | string | null;
  top_places_mode: TopPlacesMode | string | null;
  top_places_value: number | null;
  top_places_distribution: TopPlacesDistribution | string | null;
  scaled_first_place_pct?: number | null;
  funding_model: FundingModel | string | null;
  creator_contribution: number;
  max_participants: number | null;
  min_participants?: number | null;
  start_roll_pending?: boolean | null;
  start_roll_keep_days?: number | null;
  start_roll_shift_days?: number | null;
  is_unlimited: boolean;
  start_mode?: string | null;
  start_within_value?: number | null;
  start_within_unit?: string | null;
  full_lobby_start_time?: string | null;
  full_lobby_day_offset?: number | null;
  end_mode?: string | null;
  length_value?: number | null;
  length_unit?: string | null;
  creator_participating?: boolean;
  cover_image_url?: string | null;
  sponsor_name?: string | null;
  sponsor_logo_url?: string | null;
  rules_video_url?: string | null;
  official_started_at?: string | null;
  judging_started_at?: string | null;
  distribution_mode?: string | null;
  distribution_scheduled_at?: string | null;
  distributed_at?: string | null;
  rules_list?: unknown;
  rules_structured?: unknown;
  category: ChallengeCategory | string | null;
  challenge_type: ChallengeKind | string | null;
  visibility: ChallengeVisibility | string | null;
  discoverability?: ChallengeDiscoverability | string | null;
  privacy_mode?: PrivacyMode | string | null;
  scoring_method?: string | null;
  scoring_config?: unknown;
  comparable_points_config?: unknown;
  scoring_version?: number | null;
  allowed_states?: string[] | null;
  challenge_lane?: ChallengeLane | string | null;
  currency: WalletCurrency | string | null;
  host_funded?: boolean;
  host_budget?: number;
  format?: ChallengeFormat | string | null;
  task?: string | null;
  required_checkins?: number | null;
  misses_allowed?: number;
  join_until_at?: string | null;
  host_rigor?: 'friendly' | 'normal' | 'strict' | string | null;
  proof_type?: SimpleProofType | string | null;
  proof_review?: ProofReview | string | null;
  payout_mode?: PayoutMode | string | null;
  cumulative_metric?: CumulativeMetric | string | null;
  cumulative_target?: number | null;
  cumulative_window?: CumulativeWindow | string | null;
  win_window?: 'challenge' | 'week' | string | null;
  metrics?: Array<{ id: string; target: number; name: string; unit?: 'mi' | 'km' | null }> | null;
  distance_meters_required?: number | null;
  timezone?: string | null;
  start_rule?: string | null;
  cancelled_at?: string | null;
  cancelled_by?: string | null;
  series_id?: string | null;
  armed_at?: string | null;
  day_windows?: Array<{ day: number; date: string; starts_at: string; ends_at: string }> | null;
  /** Standing house Official Coin rooms. Never set on cash Officials or Pinnacle. */
  official_kind?: 'coin_weekly' | 'coin_monthly' | string | null;
  /** `count_days` for Official Coin. Knockout consistency leaves this null. */
  score_mode?: string | null;
  window_reset?: 'weekly_chicago' | 'monthly_chicago' | string | null;
  prize_guarantee_coins?: number | null;
  created_at: string;
  updated_at: string;
}

export interface ChallengeWithStats extends Challenge {
  participant_count: number;
  eligible_count?: number;
  eliminated_count?: number;
}

export interface ChallengeParticipant {
  id: string;
  challenge_id: string;
  user_id: string;
  status: ParticipantStatus;
  days_completed: number;
  joined_at: string;
  began_at?: string | null;
  ends_at?: string | null;
  attempt_no?: number | null;
  completed_at: string | null;
  eliminated_at: string | null;
  ready_at?: string | null;
  points?: number;
  buy_in_paid?: number;
  currency?: WalletCurrency | string | null;
  distance_meters_total?: number | null;
  metric_totals?: Record<string, number> | null;
  live_mute?: LiveMute | string | null;
  scoring_lane?: string | null;
  roster_role?: 'participant' | 'observer' | string | null;
  place?: number | null;
  result?: string | null;
  /** Shard key. `default` until 100-cap rooms ship. */
  room_id?: string | null;
  /** Official Coin: when this person became eligible in the current window. */
  window_starts_at?: string | null;
  window_ends_at?: string | null;
}

export interface ChallengeParticipantWithProfile extends ChallengeParticipant {
  profile?: PublicProfile | null;
}

export interface ChallengeSettlement {
  id: string;
  challenge_id: string;
  settled_by: string | null;
  prize_pool: number;
  distributed: number;
  prize_structure: PrizeStructure | string;
  winner_count: number;
  settled_at: string;
  slices?: ChallengePayout[];
}

export interface ChallengePayout {
  id?: string;
  settlement_id?: string;
  challenge_id?: string;
  user_id: string;
  place: number;
  score: number;
  amount: number;
  reason: string;
  created_at?: string;
}

export interface ChallengePayoutWithProfile extends ChallengePayout {
  profile?: PublicProfile | null;
}

export interface ChallengeSettlementView {
  already_settled: boolean;
  settlement: ChallengeSettlement;
  payouts: ChallengePayoutWithProfile[];
}

export type WorkoutProofKind = 'camera' | 'health_workout' | string;

export interface WorkoutSubmission {
  id: string;
  challenge_id: string;
  user_id: string;
  submission_date: string;
  pre_selfie_url: string | null;
  post_selfie_url: string | null;
  hr_monitor_url: string | null;
  notes: string | null;
  status: SubmissionStatus;
  task_ids?: string[];
  proof_parts?: Record<string, ChallengeProofPart> | null;
  proof_kind?: WorkoutProofKind | null;
  health_workout_id?: string | null;
  created_at: string;
}

export interface HealthConnection {
  id: string;
  user_id: string;
  provider: 'apple_health' | 'health_connect' | string;
  status: 'connected' | 'disconnected' | string;
  last_synced_at: string | null;
  hk_workout_anchor?: string | null;
  last_error?: string | null;
  created_at: string;
  updated_at: string;
}

export interface HealthBodyDayRecord {
  user_id: string;
  day: string;
  provider: 'apple_health' | 'health_connect' | string;
  steps: number | null;
  calories: number | null;
  stand_hours: number | null;
  move_kcal: number | null;
  exercise_min: number | null;
  sleep_min: number | null;
  heart_rate: number | null;
  synced_at: string;
}

export interface HealthWorkoutRecord {
  id: string;
  user_id: string;
  provider: 'apple_health' | 'health_connect' | string;
  provider_workout_id: string;
  activity_type: string;
  activity_label: string;
  started_at: string;
  ended_at: string;
  duration_sec: number;
  calories_kcal: number | null;
  distance_m: number | null;
  hr_avg: number | null;
  hr_max: number | null;
  source_bundle: string | null;
  confidence: string;
  raw_summary: Record<string, unknown>;
  dismissed_at?: string | null;
  begin_notified_at?: string | null;
  created_at: string;
}

/**
 * One workout per check-in, from any source: a vendor attach, a screenshot read, or hand-entered
 * numbers. Clocks are nullable because a screenshot often shows no wall-clock range, and inventing
 * one would put a fabricated window on a proof artifact.
 */
/** Per-user read cursor for a challenge Live thread. Owner-only; see live_thread_reads. */
export interface LiveThreadReadRecord {
  user_id: string;
  challenge_id: string;
  last_read_at: string;
  updated_at: string;
}

/** Heartbeat while this person is looking at that challenge's Live tab. Owner-only. */
export interface LiveThreadFocusRecord {
  user_id: string;
  challenge_id: string;
  focused_at: string;
}

/**
 * What one workout's heart rate looked like, compared later against the same account's own history.
 *
 * For the case provenance cannot see: the owner hands their own watch to someone else to finish a
 * workout for them, so the account, the device and the workout are all genuinely theirs. Derived
 * statistics only, and never compared against another person.
 */
export interface WorkoutHrSignatureRecord {
  id: string;
  user_id: string;
  provider_workout_id: string;
  activity_type: string;
  activity_label: string | null;
  /** The device that recorded it, so a signature shift can be told apart from a device swap. */
  source_id: string | null;
  started_at: string;
  duration_sec: number;
  /** Readings behind these numbers. Few readings make every figure below softer. */
  points: number;
  hr_mean: number;
  hr_peak: number;
  hr_floor: number;
  hr_sd: number;
  onset_bpm_min: number | null;
  recovery_bpm_min: number | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutSessionRecord {
  id: string;
  user_id: string;
  challenge_id: string | null;
  checkin_id: string | null;
  post_id: string | null;
  source: 'healthkit' | 'health_connect' | 'ocr' | 'manual';
  activity_type: string | null;
  activity_label: string | null;
  started_at: string | null;
  ended_at: string | null;
  duration_sec: number | null;
  active_kcal: number | null;
  total_kcal: number | null;
  distance_m: number | null;
  hr_min: number | null;
  hr_avg: number | null;
  hr_max: number | null;
  vendor_workout_id: string | null;
  proof_url: string | null;
  /** Simplified GPS track, or null for indoor / unavailable. Vendor attaches only. */
  route: WorkoutRoute | null;
  ocr_confidence: number | null;
  ocr_raw: string | null;
  ocr_skip_reason: string | null;
  backfilled: boolean;
  /**
   * True when the stored proof card image shows numbers this row no longer agrees with. The card is a
   * JPEG, so repairing the row cannot repair the picture — the app redraws it and clears this.
   */
  card_needs_redraw: boolean;
  created_at: string;
  updated_at: string;
}

export interface HealthWorkoutStart {
  id: string;
  user_id: string;
  challenge_id: string;
  started_at: string;
  activity_type: string | null;
  goal_seconds: number | null;
  created_at: string;
}

export type { PostAudience };

export type QuoteSnapshot = {
  author_id: string;
  display_name: string;
  username: string;
  avatar_url: string | null;
  body: string;
  media_preview_url: string | null;
  created_at: string;
  audience?: string | null;
  reel_id?: string | null;
  story_id?: string | null;
  kind?: 'round' | 'wave';
};

export interface Post {
  id: string;
  author_id: string;
  challenge_id: string | null;
  circle_id?: string | null;
  content: string | null;
  media_urls: string[];
  /** Per-media captions aligned with media_urls. Check-in proof captions. */
  media_captions?: Array<string | null> | null;
  /** Display-safe fitness stats for the check-in chip row. Null for non-fitness and honor. */
  checkin_stats?: CheckinProofStats | null;
  audience?: PostAudience;
  audience_user_ids?: string[];
  moderation_status?: 'visible' | 'under_review' | 'removed' | string | null;
  quoted_post_id?: string | null;
  quote_snapshot?: QuoteSnapshot | null;
  deleted_at?: string | null;
  wall_host_id?: string | null;
  wall_removed_at?: string | null;
  checkin_id?: string | null;
  checkin_stage?: string | null;
  source?: PostSource | null;
  system_kind?: string | null;
  edited_at?: string | null;
  hidden_media_urls?: string[] | null;
  hidden_from_home?: boolean | null;
  type?: PostType | null;
  duration_ms?: number | null;
  overlays?: unknown[] | null;
  hidden_from_rail?: boolean | null;
  parent_id?: string | null;
  /** The lift session this post's recap card renders from, and what makes that session readable. */
  lift_session_id?: string | null;
  /** Frozen session so viewers can open the card if the live row is gone. */
  lift_snapshot?: unknown;
  created_at: string;
}

export type PostSource = 'challenge' | 'checkin' | 'feed' | 'share' | 'profile_photo' | 'circle';
export type PostType =
  | 'feed'
  | 'checkin'
  | 'challenge'
  | 'share'
  | 'profile_photo'
  | 'wave'
  | 'round'
  | 'round_share'
  | 'wave_share'
  | 'circle_invite'
  | 'circle_join'
  | 'circle_challenge_share'
  | 'lift_session';

export type ComposeInput = {
  content: string;
  mediaUrls?: string[];
  audience?: PostAudience;
  audienceUserIds?: string[];
  mentionedUserIds?: string[];
  mentionedEntities?: Array<{ kind: 'user' | 'challenge' | 'circle'; id: string }>;
  wallHostId?: string | null;
  quotedPostId?: string | null;
  quoteSnapshot?: QuoteSnapshot | null;
  challengeId?: string | null;
  circleId?: string | null;
  /** A saved lift session whose recap card rides along with this post. */
  liftSessionId?: string | null;
  /** Frozen lift for viewers who cannot read the live session. */
  liftSnapshot?: unknown;
  source?: PostSource;
  type?: PostType;
  durationMs?: number | null;
  parentId?: string | null;
};

export type PostMention = {
  userId: string;
  username: string;
  displayName?: string | null;
  available: boolean;
  kind?: 'user' | 'challenge' | 'circle';
};

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  parent_id?: string | null;
  content: string;
  created_at: string;
  edited_at?: string | null;
  deleted_at?: string | null;
  mentions?: PostMention[];
}

export interface CommentWithAuthor extends Comment {
  author?: PublicProfile | null;
  replies?: CommentWithAuthor[];
  reactions?: Reaction[];
}

export interface PostWithMeta extends Post {
  author?: PublicProfile | null;
  wall_host?: PublicProfile | null;
  circle?: { id: string; name: string; visibility?: 'friends' | 'friends_of_friends' | 'public' } | null;
  comments?: CommentWithAuthor[];
  reactions?: Reaction[];
  mentions?: PostMention[];
  share_parent?: PostWithMeta | null;
}

export interface Reaction {
  id: string;
  user_id: string;
  post_id: string | null;
  comment_id?: string | null;
  reaction_type: ReactionType;
  created_at: string;
}

export interface CoinTransfer {
  id: string;
  sender_id: string;
  recipient_id: string;
  amount: number;
  currency?: WalletCurrency | string | null;
  note?: string | null;
  created_at: string;
}

export type CalloutFormat = 'consistency' | 'points';

export type CalloutStatus =
  | 'pending'
  | 'active'
  | 'resolving'
  | 'settled'
  | 'disputed'
  | 'cancelled';

export interface CalloutObserver {
  callout_id: string;
  user_id: string;
  invited_by: string;
  created_at: string;
}

export interface Callout {
  id: string;
  challenger_id: string;
  opponent_id: string;
  currency: WalletCurrency;
  stake_amount: number;
  win_condition: string;
  deadline: string;
  status: CalloutStatus;
  held: boolean;
  challenger_pick: string | null;
  opponent_pick: string | null;
  winner_id: string | null;
  challenger_cancel_at: string | null;
  opponent_cancel_at: string | null;
  challenge_id?: string | null;
  format?: CalloutFormat | string | null;
  proofs?: ChallengeProof[] | null;
  expires_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type NotificationType =
  | 'challenge_invite'
  | 'challenge_new'
  | 'challenge_starting'
  | 'challenge_join_confirmed'
  | 'challenge_checkin_reminder'
  | 'challenge_checkin'
  | 'competitor_dropped'
  | 'challenge_won'
  | 'challenge_lost'
  | 'payout_received'
  | 'profile_incomplete'
  | 'interests_reminder'
  | 'friend_request'
  | 'friend_accepted'
  | 'friend_challenge'
  | 'post_comment'
  | 'post_reaction'
  | 'post_reposted'
  | 'tagged'
  | 'mentioned'
  | 'profile_wall'
  | 'challenge_joined'
  | 'follow'
  | 'coins_received'
  | 'challenge_settled'
  | 'challenge_placed'
  | 'challenge_eliminated'
  | 'callout_received'
  | 'callout_accepted'
  | 'callout_resolved'
  | 'callout_disputed'
  | 'callout_cancelled'
  | 'callout_observer_invited'
  | 'badge_unlocked'
  | 'challenge_cancelled'
  | 'message'
  | 'official_started'
  | 'proof_flagged'
  | 'coin_grant'
  | 'story_reaction'
  | 'story_comment'
  | 'story_shared'
  | 'start_rolled'
  | 'bob_encouragement'
  | 'circle_invite'
  | 'circle_invite_accepted'
  | 'circle_join'
  | 'circle_post'
  | 'circle_challenge_share'
  | 'live_message'
  | 'live_checkin'
  | 'live_reply';

export type NotificationData = {
  challenge_id?: string;
  challengeId?: string;
  circle_id?: string;
  circleId?: string;
  post_id?: string;
  postId?: string;
  actor_id?: string;
  actorId?: string;
  from_user_id?: string;
  notification_id?: string;
  comment_id?: string;
  commentId?: string;
  parent_comment_id?: string;
  story_id?: string;
  reel_id?: string;
  username?: string;
  amount?: number;
  transfer_id?: string;
  place?: number;
  callout_id?: string;
  title?: string;
  currency?: string;
  badge_key?: string;
  coin_reward?: number;
  href?: string;
  url?: string;
  dedupe_key?: string;
  conversation_id?: string;
  grant_key?: string;
  starts_at?: string;
  keep_days?: number;
  can_shorten?: boolean;
  category?: string;
  line_index?: number;
  actor_ids?: string[];
  count?: number;
  stack_key?: string;
  high_five?: boolean;
  winner_ids?: string[];
  challenge_title?: string;
  period_key?: string;
  offset_hours?: number;
};

export interface AppNotification {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: NotificationType | string;
  title: string;
  body: string | null;
  data: NotificationData;
  read_at: string | null;
  created_at: string;
  actor?: PublicProfile | null;
}

export interface ChallengeInvite {
  id: string;
  challenge_id: string;
  inviter_id: string;
  invitee_id: string | null;
  token?: string;
  status?: 'pending' | 'accepted' | 'revoked' | string;
  accepted_at?: string | null;
  created_at: string;
}

export type ChallengeInviteWithInvitee = ChallengeInvite & {
  invitee?: Pick<PublicProfile, 'id' | 'username' | 'display_name' | 'avatar_url'> | null;
};

export type CreateChallengeInviteResult = {
  ok: boolean;
  invite_id: string;
  challenge_id: string;
  token: string;
};

export type AcceptChallengeInviteResult = {
  ok: boolean;
  challenge_id: string;
  already_host?: boolean;
  already_accepted?: boolean;
};

export type ProfileUpdate = Partial<
  Pick<
    Profile,
    | 'username'
    | 'display_name'
    | 'avatar_url'
    | 'bio'
    | 'height_cm'
    | 'current_weight'
    | 'goal_weight'
    | 'weight_unit'
    | 'gender'
    | 'body_fat_pct'
    | 'body_metrics_completed_at'
    | 'fitness_profile'
    | 'typical_weekly_workout_frequency'
    | 'primary_activities'
    | 'skill_tags'
    | 'show_fitness_stats_publicly'
    | 'motivation_tone'
    | 'encouragement_tone'
    | 'allow_profile_posts'
    | 'profile_visibility'
    | 'default_post_audience'
    | 'mute_mentions'
    | 'checkin_share_home'
    | 'checkin_share_wave'
    | 'date_of_birth'
    | 'interests_prompted_at'
    | 'interests_dismissed_home_at'
    | 'interests_skipped_all_at'
    | 'interests_nudge_at'
    | 'contextual_tours_seen'
    | 'tour_dismissed_at'
    | 'declared_region'
    | 'home_state'
    | 'phone'
    | 'teacher_camera_ready_at'
    | 'teacher_hr_source'
    | 'address_line1'
    | 'address_line2'
    | 'city'
    | 'postal_code'
    | 'country'
  >
>;

type Relationship<
  ForeignKeyName extends string,
  Columns extends string,
  ReferencedRelation extends string,
  ReferencedColumns extends string,
  IsOneToOne extends boolean = false,
> = {
  foreignKeyName: ForeignKeyName;
  columns: Columns[];
  isOneToOne: IsOneToOne;
  referencedRelation: ReferencedRelation;
  referencedColumns: ReferencedColumns[];
};

type AsRecord<T> = {
  [K in keyof T]: T[K];
};

type TableDef<
  Row,
  Insert = Partial<Row>,
  Update = Partial<Row>,
  Relationships extends unknown[] = [],
> = {
  Row: AsRecord<Row>;
  Insert: AsRecord<Insert>;
  Update: AsRecord<Update>;
  Relationships: Relationships;
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<
        Profile,
        Omit<Profile, 'created_at' | 'updated_at' | 'credits' | 'coins' | 'bucks'> & {
          credits?: number;
          coins?: number;
          bucks?: number;
          created_at?: string;
          updated_at?: string;
        }
      >;
      challenges: TableDef<
        Challenge,
        Partial<Challenge>,
        Partial<Challenge>,
        [Relationship<'challenges_created_by_fkey', 'created_by', 'profiles', 'id'>]
      >;
      challenge_drafts: TableDef<
        {
          id?: string;
          owner_id?: string;
          user_id?: string;
          title?: string | null;
          step?: number;
          start_path?: string | null;
          template_id?: string | null;
          source_challenge_id?: string | null;
          payload: Record<string, unknown>;
          updated_at?: string;
        },
        Partial<{
          id: string;
          owner_id: string;
          user_id: string;
          title: string | null;
          step: number;
          start_path: string | null;
          template_id: string | null;
          source_challenge_id: string | null;
          payload: Record<string, unknown>;
          updated_at: string;
        }>
      >;
      challenge_participants: TableDef<
        ChallengeParticipant,
        Partial<ChallengeParticipant>,
        Partial<ChallengeParticipant>,
        [
          Relationship<
            'challenge_participants_challenge_id_fkey',
            'challenge_id',
            'challenges',
            'id'
          >,
          Relationship<'challenge_participants_user_id_fkey', 'user_id', 'profiles', 'id'>,
        ]
      >;
      challenge_settlements: TableDef<
        ChallengeSettlement,
        Partial<ChallengeSettlement>,
        Partial<ChallengeSettlement>,
        [
          Relationship<
            'challenge_settlements_challenge_id_fkey',
            'challenge_id',
            'challenges',
            'id'
          >,
        ]
      >;
      challenge_payouts: TableDef<
        ChallengePayout,
        Partial<ChallengePayout>,
        Partial<ChallengePayout>,
        [
          Relationship<'challenge_payouts_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
          Relationship<'challenge_payouts_user_id_fkey', 'user_id', 'profiles', 'id'>,
        ]
      >;
      challenge_moderators: TableDef<
        { challenge_id: string; user_id: string; assigned_at?: string; assigned_by?: string | null },
        Partial<{ challenge_id: string; user_id: string; assigned_at?: string; assigned_by?: string | null }>,
        Partial<{ challenge_id: string; user_id: string }>,
        []
      >;
      coin_transfers: TableDef<
        CoinTransfer,
        Partial<CoinTransfer>,
        Partial<CoinTransfer>,
        [
          Relationship<'coin_transfers_sender_id_fkey', 'sender_id', 'profiles', 'id'>,
          Relationship<'coin_transfers_recipient_id_fkey', 'recipient_id', 'profiles', 'id'>,
        ]
      >;
      callouts: TableDef<
        Callout,
        Partial<Callout>,
        Partial<Callout>,
        [
          Relationship<'callouts_challenger_id_fkey', 'challenger_id', 'profiles', 'id'>,
          Relationship<'callouts_opponent_id_fkey', 'opponent_id', 'profiles', 'id'>,
        ]
      >;
      callout_observers: TableDef<
        CalloutObserver,
        Partial<CalloutObserver>,
        Partial<CalloutObserver>,
        [
          Relationship<'callout_observers_callout_id_fkey', 'callout_id', 'callouts', 'id'>,
          Relationship<'callout_observers_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'callout_observers_invited_by_fkey', 'invited_by', 'profiles', 'id'>,
        ]
      >;
      challenge_invites: TableDef<
        ChallengeInvite,
        Partial<ChallengeInvite>,
        Partial<ChallengeInvite>,
        [
          Relationship<'challenge_invites_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
          Relationship<'challenge_invites_inviter_id_fkey', 'inviter_id', 'profiles', 'id'>,
          Relationship<'challenge_invites_invitee_id_fkey', 'invitee_id', 'profiles', 'id'>,
        ]
      >;
      notifications: TableDef<
        AppNotification,
        Partial<AppNotification>,
        Partial<AppNotification>,
        [
          Relationship<'notifications_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'notifications_actor_id_fkey', 'actor_id', 'profiles', 'id'>,
        ]
      >;
      workout_submissions: TableDef<
        WorkoutSubmission,
        Partial<WorkoutSubmission>,
        Partial<WorkoutSubmission>,
        [
          Relationship<
            'workout_submissions_challenge_id_fkey',
            'challenge_id',
            'challenges',
            'id'
          >,
          Relationship<'workout_submissions_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<
            'workout_submissions_health_workout_id_fkey',
            'health_workout_id',
            'health_workouts',
            'id'
          >,
        ]
      >;
      health_connections: TableDef<
        HealthConnection,
        Partial<HealthConnection>,
        Partial<HealthConnection>,
        [Relationship<'health_connections_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      health_body_days: TableDef<
        HealthBodyDayRecord,
        Partial<HealthBodyDayRecord>,
        Partial<HealthBodyDayRecord>
      >;
      challenge_scoring_audit: TableDef<
        {
          id: string;
          challenge_id: string;
          version: number;
          changed_by: string | null;
          changed_at: string;
          summary: string | null;
          config_snapshot: unknown;
        }
      >;
      challenge_checkins: TableDef<
        {
          id: string;
          user_id: string;
          challenge_id: string;
          period_key: string;
          status: 'in_progress' | 'ready' | 'submitted';
          proof_parts: Record<string, unknown>;
          pre_selfie_url: string | null;
          post_selfie_url: string | null;
          hr_monitor_url: string | null;
          notes: string | null;
          health_workout_id: string | null;
          workout_submission_id: string | null;
          started_at: string;
          submitted_at: string | null;
          scoring_version: number | null;
          created_at: string;
          updated_at: string;
          logged_by: string | null;
        },
        Partial<{
          user_id: string;
          challenge_id: string;
          period_key: string;
          status: 'in_progress' | 'ready' | 'submitted';
          proof_parts: Record<string, unknown>;
        }>,
        Partial<{
          status: 'in_progress' | 'ready' | 'submitted';
          proof_parts: Record<string, unknown>;
          submitted_at: string | null;
          logged_by: string | null;
        }>,
        [
          Relationship<'challenge_checkins_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'challenge_checkins_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
        ]
      >;
      health_workouts: TableDef<
        HealthWorkoutRecord,
        Partial<HealthWorkoutRecord>,
        Partial<HealthWorkoutRecord>,
        [Relationship<'health_workouts_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      live_thread_reads: TableDef<
        LiveThreadReadRecord,
        Partial<LiveThreadReadRecord>,
        Partial<LiveThreadReadRecord>,
        [Relationship<'live_thread_reads_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>]
      >;
      live_thread_focus: TableDef<
        LiveThreadFocusRecord,
        Partial<LiveThreadFocusRecord>,
        Partial<LiveThreadFocusRecord>,
        [
          Relationship<'live_thread_focus_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'live_thread_focus_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
        ]
      >;
      workout_hr_signatures: TableDef<
        WorkoutHrSignatureRecord,
        Partial<WorkoutHrSignatureRecord>,
        Partial<WorkoutHrSignatureRecord>,
        [Relationship<'workout_hr_signatures_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      workout_sessions: TableDef<
        WorkoutSessionRecord,
        Partial<WorkoutSessionRecord>,
        Partial<WorkoutSessionRecord>,
        [
          Relationship<'workout_sessions_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'workout_sessions_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
          Relationship<'workout_sessions_checkin_id_fkey', 'checkin_id', 'challenge_checkins', 'id'>,
        ]
      >;
      lift_exercises: TableDef<
        {
          id: string;
          name: string;
          primary_muscle: string;
          secondary_muscles: string[];
          aliases: string[];
          is_official: boolean;
          created_at: string;
        },
        never,
        never
      >;
      lift_custom_exercises: TableDef<
        LiftCustomExerciseRow,
        Omit<LiftCustomExerciseRow, 'id' | 'created_at'> & { id?: string; created_at?: string },
        Partial<LiftCustomExerciseRow>,
        [Relationship<'lift_custom_exercises_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      lift_cardio_methods: TableDef<
        { id: string; name: string; sort: number; created_at: string },
        { id: string; name: string; sort?: number },
        Partial<{ id: string; name: string; sort: number }>,
        []
      >;
      lift_sessions: TableDef<
        LiftSessionRow,
        Partial<LiftSessionRow>,
        Partial<LiftSessionRow>,
        [Relationship<'lift_sessions_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      counters: TableDef<
        CounterRow,
        Partial<CounterRow>,
        Partial<CounterRow>,
        [Relationship<'counters_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      counter_metrics: TableDef<
        CounterMetricRow,
        Partial<CounterMetricRow>,
        Partial<CounterMetricRow>,
        [Relationship<'counter_metrics_counter_id_fkey', 'counter_id', 'counters', 'id'>]
      >;
      lift_session_exercises: TableDef<
        LiftSessionExerciseRow,
        Partial<LiftSessionExerciseRow>,
        Partial<LiftSessionExerciseRow>,
        [
          Relationship<
            'lift_session_exercises_session_id_fkey',
            'session_id',
            'lift_sessions',
            'id'
          >,
        ]
      >;
      lift_sets: TableDef<
        LiftSetRow,
        Partial<LiftSetRow>,
        Partial<LiftSetRow>,
        [
          Relationship<
            'lift_sets_exercise_row_id_fkey',
            'exercise_row_id',
            'lift_session_exercises',
            'id'
          >,
        ]
      >;
      health_workout_starts: TableDef<
        HealthWorkoutStart,
        Partial<HealthWorkoutStart>,
        Partial<HealthWorkoutStart>,
        [
          Relationship<'health_workout_starts_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'health_workout_starts_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
        ]
      >;
      follows: TableDef<
        Follow,
        Partial<Follow>,
        Partial<Follow>,
        [
          Relationship<'follows_follower_id_fkey', 'follower_id', 'profiles', 'id'>,
          Relationship<'follows_following_id_fkey', 'following_id', 'profiles', 'id'>,
        ]
      >;
      friendships: TableDef<
        Friendship,
        Partial<Friendship>,
        Partial<Friendship>,
        [
          Relationship<'friendships_user_a_id_fkey', 'user_a_id', 'profiles', 'id'>,
          Relationship<'friendships_user_b_id_fkey', 'user_b_id', 'profiles', 'id'>,
          Relationship<'friendships_requested_by_fkey', 'requested_by', 'profiles', 'id'>,
        ]
      >;
      feed_events: TableDef<
        FeedEvent,
        Partial<FeedEvent>,
        Partial<FeedEvent>,
        [
          Relationship<'feed_events_actor_id_fkey', 'actor_id', 'profiles', 'id'>,
          Relationship<'feed_events_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
        ]
      >;
      stories: TableDef<
        Story,
        Partial<Story>,
        Partial<Story>,
        [
          Relationship<'stories_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'stories_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
        ]
      >;
      story_reactions: TableDef<
        StoryReaction,
        Partial<StoryReaction>,
        Partial<StoryReaction>,
        [
          Relationship<'story_reactions_story_id_fkey', 'story_id', 'stories', 'id'>,
          Relationship<'story_reactions_user_id_fkey', 'user_id', 'profiles', 'id'>,
        ]
      >;
      story_comments: TableDef<
        StoryComment,
        Partial<StoryComment>,
        Partial<StoryComment>,
        [
          Relationship<'story_comments_story_id_fkey', 'story_id', 'stories', 'id'>,
          Relationship<'story_comments_user_id_fkey', 'user_id', 'profiles', 'id'>,
        ]
      >;
      story_views: TableDef<
        StoryView,
        Partial<StoryView>,
        Partial<StoryView>,
        [
          Relationship<'story_views_story_id_fkey', 'story_id', 'stories', 'id'>,
          Relationship<'story_views_viewer_id_fkey', 'viewer_id', 'profiles', 'id'>,
        ]
      >;
      reels: TableDef<
        Reel,
        Partial<Reel>,
        Partial<Reel>,
        [
          Relationship<'reels_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'reels_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
        ]
      >;
      reel_tags: TableDef<
        ReelTag,
        Partial<ReelTag>,
        Partial<ReelTag>,
        [
          Relationship<'reel_tags_reel_id_fkey', 'reel_id', 'reels', 'id'>,
          Relationship<'reel_tags_tagged_user_id_fkey', 'tagged_user_id', 'profiles', 'id'>,
        ]
      >;
      conversations: TableDef<
        Conversation,
        Partial<Conversation>,
        Partial<Conversation>,
        [Relationship<'conversations_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>]
      >;
      conversation_members: TableDef<
        ConversationMember,
        Partial<ConversationMember>,
        Partial<ConversationMember>,
        [
          Relationship<
            'conversation_members_conversation_id_fkey',
            'conversation_id',
            'conversations',
            'id'
          >,
          Relationship<'conversation_members_user_id_fkey', 'user_id', 'profiles', 'id'>,
        ]
      >;
      messages: TableDef<
        Message,
        Partial<Message>,
        Partial<Message>,
        [
          Relationship<'messages_conversation_id_fkey', 'conversation_id', 'conversations', 'id'>,
          Relationship<'messages_sender_id_fkey', 'sender_id', 'profiles', 'id'>,
        ]
      >;
      badges: TableDef<BadgeDefinition, Partial<BadgeDefinition>, Partial<BadgeDefinition>>;
      user_badges: TableDef<
        UserBadge,
        Partial<UserBadge>,
        Partial<UserBadge>,
        [
          Relationship<'user_badges_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'user_badges_badge_key_fkey', 'badge_key', 'badges', 'key'>,
        ]
      >;
      wallet_ledger: TableDef<
        WalletLedgerEntry,
        Partial<WalletLedgerEntry>,
        Partial<WalletLedgerEntry>,
        [Relationship<'wallet_ledger_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      circles: TableDef<
        {
          id: string;
          created_by: string;
          name: string;
          focus: string;
          description: string | null;
          banner_url: string | null;
          visibility: 'friends' | 'friends_of_friends' | 'public';
          created_at: string;
          updated_at: string;
        },
        Partial<{
          id: string;
          created_by: string;
          name: string;
          focus: string;
          description: string | null;
          banner_url: string | null;
          visibility: 'friends' | 'friends_of_friends' | 'public';
          created_at: string;
          updated_at: string;
        }>,
        Partial<{
          id: string;
          created_by: string;
          name: string;
          focus: string;
          description: string | null;
          banner_url: string | null;
          visibility: 'friends' | 'friends_of_friends' | 'public';
          created_at: string;
          updated_at: string;
        }>,
        [Relationship<'circles_created_by_fkey', 'created_by', 'profiles', 'id'>]
      >;
      circle_members: TableDef<
        {
          circle_id: string;
          user_id: string;
          role: 'host' | 'member';
          joined_at: string;
        },
        Partial<{
          circle_id: string;
          user_id: string;
          role: 'host' | 'member';
          joined_at: string;
        }>,
        Partial<{
          circle_id: string;
          user_id: string;
          role: 'host' | 'member';
          joined_at: string;
        }>,
        [
          Relationship<'circle_members_circle_id_fkey', 'circle_id', 'circles', 'id'>,
          Relationship<'circle_members_user_id_fkey', 'user_id', 'profiles', 'id'>,
        ]
      >;
      circle_invites: TableDef<
        {
          id: string;
          circle_id: string;
          inviter_id: string;
          invitee_id: string;
          status: 'pending' | 'accepted' | 'declined';
          channel: 'feed' | 'dm' | 'push';
          created_at: string;
        },
        Partial<{
          id: string;
          circle_id: string;
          inviter_id: string;
          invitee_id: string;
          status: 'pending' | 'accepted' | 'declined';
          channel: 'feed' | 'dm' | 'push';
          created_at: string;
        }>,
        Partial<{
          id: string;
          circle_id: string;
          inviter_id: string;
          invitee_id: string;
          status: 'pending' | 'accepted' | 'declined';
          channel: 'feed' | 'dm' | 'push';
          created_at: string;
        }>,
        [
          Relationship<'circle_invites_circle_id_fkey', 'circle_id', 'circles', 'id'>,
          Relationship<'circle_invites_inviter_id_fkey', 'inviter_id', 'profiles', 'id'>,
          Relationship<'circle_invites_invitee_id_fkey', 'invitee_id', 'profiles', 'id'>,
        ]
      >;
      circle_pins: TableDef<
        {
          circle_id: string;
          challenge_id: string;
          pinned_by: string;
          sort_index: number;
          pinned_at: string;
        },
        Partial<{
          circle_id: string;
          challenge_id: string;
          pinned_by: string;
          sort_index: number;
          pinned_at: string;
        }>,
        Partial<{
          circle_id: string;
          challenge_id: string;
          pinned_by: string;
          sort_index: number;
          pinned_at: string;
        }>,
        [
          Relationship<'circle_pins_circle_id_fkey', 'circle_id', 'circles', 'id'>,
          Relationship<'circle_pins_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
          Relationship<'circle_pins_pinned_by_fkey', 'pinned_by', 'profiles', 'id'>,
        ]
      >;
      posts: TableDef<
        Post,
        Partial<Post>,
        Partial<Post>,
        [
          Relationship<'posts_author_id_fkey', 'author_id', 'profiles', 'id'>,
          Relationship<'posts_challenge_id_fkey', 'challenge_id', 'challenges', 'id'>,
          Relationship<'posts_circle_id_fkey', 'circle_id', 'circles', 'id'>,
          Relationship<'posts_quoted_post_id_fkey', 'quoted_post_id', 'posts', 'id'>,
        ]
      >;
      post_hides: TableDef<
        { user_id: string; post_id: string; created_at: string },
        Partial<{ user_id: string; post_id: string; created_at: string }>,
        Partial<{ user_id: string; post_id: string; created_at: string }>,
        [
          Relationship<'post_hides_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'post_hides_post_id_fkey', 'post_id', 'posts', 'id'>,
        ]
      >;
      post_reports: TableDef<
        {
          id: string;
          post_id: string;
          reporter_id: string;
          reason: string;
          created_at: string;
        },
        Partial<{
          id: string;
          post_id: string;
          reporter_id: string;
          reason: string;
          created_at: string;
        }>,
        Partial<{
          id: string;
          post_id: string;
          reporter_id: string;
          reason: string;
          created_at: string;
        }>,
        [
          Relationship<'post_reports_post_id_fkey', 'post_id', 'posts', 'id'>,
          Relationship<'post_reports_reporter_id_fkey', 'reporter_id', 'profiles', 'id'>,
        ]
      >;
      mutes: TableDef<
        { user_id: string; muted_user_id: string; created_at: string },
        Partial<{ user_id: string; muted_user_id: string; created_at: string }>,
        Partial<{ user_id: string; muted_user_id: string; created_at: string }>,
        [
          Relationship<'mutes_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'mutes_muted_user_id_fkey', 'muted_user_id', 'profiles', 'id'>,
        ]
      >;
      blocks: TableDef<
        { blocker_id: string; blocked_id: string; created_at: string },
        Partial<{ blocker_id: string; blocked_id: string; created_at: string }>,
        Partial<{ blocker_id: string; blocked_id: string; created_at: string }>,
        [
          Relationship<'blocks_blocker_id_fkey', 'blocker_id', 'profiles', 'id'>,
          Relationship<'blocks_blocked_id_fkey', 'blocked_id', 'profiles', 'id'>,
        ]
      >;
      comments: TableDef<
        Comment,
        Partial<Comment>,
        Partial<Comment>,
        [
          Relationship<'comments_post_id_fkey', 'post_id', 'posts', 'id'>,
          Relationship<'comments_author_id_fkey', 'author_id', 'profiles', 'id'>,
          Relationship<'comments_parent_id_fkey', 'parent_id', 'comments', 'id'>,
        ]
      >;
      comment_edits: TableDef<
        {
          id: string;
          comment_id: string;
          author_id: string;
          body: string;
          created_at: string;
        },
        Partial<{
          id: string;
          comment_id: string;
          author_id: string;
          body: string;
          created_at: string;
        }>,
        Partial<{
          id: string;
          comment_id: string;
          author_id: string;
          body: string;
          created_at: string;
        }>,
        [Relationship<'comment_edits_comment_id_fkey', 'comment_id', 'comments', 'id'>]
      >;
      post_mentions: TableDef<
        {
          id: string;
          post_id: string;
          mentioned_user_id: string | null;
          challenge_id?: string | null;
          circle_id?: string | null;
          author_id: string;
          created_at: string;
        },
        Partial<{
          id: string;
          post_id: string;
          mentioned_user_id: string | null;
          challenge_id: string | null;
          circle_id: string | null;
          author_id: string;
          created_at: string;
        }>,
        Partial<{
          id: string;
          post_id: string;
          mentioned_user_id: string | null;
          challenge_id: string | null;
          circle_id: string | null;
          author_id: string;
          created_at: string;
        }>,
        [
          Relationship<'post_mentions_post_id_fkey', 'post_id', 'posts', 'id'>,
          Relationship<'post_mentions_mentioned_user_id_fkey', 'mentioned_user_id', 'profiles', 'id'>,
          Relationship<'post_mentions_author_id_fkey', 'author_id', 'profiles', 'id'>,
        ]
      >;
      comment_mentions: TableDef<
        {
          id: string;
          comment_id: string;
          mentioned_user_id: string;
          author_id: string;
          created_at: string;
        },
        Partial<{
          id: string;
          comment_id: string;
          mentioned_user_id: string;
          author_id: string;
          created_at: string;
        }>,
        Partial<{
          id: string;
          comment_id: string;
          mentioned_user_id: string;
          author_id: string;
          created_at: string;
        }>,
        [
          Relationship<'comment_mentions_comment_id_fkey', 'comment_id', 'comments', 'id'>,
          Relationship<'comment_mentions_mentioned_user_id_fkey', 'mentioned_user_id', 'profiles', 'id'>,
          Relationship<'comment_mentions_author_id_fkey', 'author_id', 'profiles', 'id'>,
        ]
      >;
      reactions: TableDef<
        Reaction,
        Partial<Reaction>,
        Partial<Reaction>,
        [
          Relationship<'reactions_user_id_fkey', 'user_id', 'profiles', 'id'>,
          Relationship<'reactions_post_id_fkey', 'post_id', 'posts', 'id'>,
          Relationship<'reactions_comment_id_fkey', 'comment_id', 'comments', 'id'>,
        ]
      >;
      app_errors: TableDef<
        AppErrorRow,
        Partial<AppErrorRow>,
        Partial<AppErrorRow>,
        [Relationship<'app_errors_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      app_opens: TableDef<
        { id: string; user_id: string; created_at: string },
        Partial<{ id: string; user_id: string; created_at: string }>,
        Partial<{ id: string; user_id: string; created_at: string }>,
        [Relationship<'app_opens_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      bug_reports: TableDef<
        BugReportRow,
        Partial<BugReportRow>,
        Partial<BugReportRow>,
        [Relationship<'bug_reports_user_id_fkey', 'user_id', 'profiles', 'id'>]
      >;
      interest_rooms: TableDef<{
        slug: string;
        title: string;
        sort_order: number;
      }>;
      interest_chips: TableDef<{
        id: string;
        room_slug: string;
        slug: string;
        label: string;
        sort_order: number;
        allows_indoor_outdoor: boolean;
        rating_kind: string | null;
        qty_kind: string | null;
      }>;
      profile_interest_rooms: TableDef<{
        user_id: string;
        room_slug: string;
        state: 'incomplete' | 'complete_empty' | 'complete_filled';
        skipped_at: string | null;
        completed_at: string | null;
        coins_granted_at: string | null;
        start_this_dismissed_at: string | null;
        updated_at: string;
      }>;
      profile_interest_chips: TableDef<{
        user_id: string;
        chip_id: string;
        excel: boolean;
        level_up: boolean;
        stance_score: number | null;
        rating_value: number | null;
        rating_unknown: boolean;
        current_qty: number | null;
        goal_qty: number | null;
        qty_period: string | null;
        goal_qty_period: string | null;
        indoor_outdoor: string | null;
        preferred_proof: string | null;
        preferred_proofs: string[];
        extras: Record<string, unknown>;
        is_public: boolean;
        pinned: boolean;
        pin_rank: number | null;
        updated_at: string;
      }>;
      profile_work: TableDef<{
        user_id: string;
        occupation: string;
        employer: string;
        updated_at: string;
      }>;
      interest_other_text: TableDef<{
        id: string;
        user_id: string;
        room_slug: string;
        raw_text: string;
        normalized_slug: string | null;
        created_at: string;
      }>;
      geo_decisions: TableDef<GeoDecision>;
    };
    Views: {
      profiles_public: {
        Row: AsRecord<PublicProfile>;
        Relationships: [];
      };
      profile_interest_chips_public: {
        Row: AsRecord<{
          user_id: string;
          chip_id: string;
          excel: boolean;
          level_up: boolean;
          is_public: boolean;
          pinned: boolean;
          pin_rank: number | null;
        }>;
        Relationships: [];
      };
    };
    Functions: {
      save_lift_session: {
        Args: {
          p_id: string;
          p_title: string | null;
          p_performed_at: string;
          p_muscle_keys: string[];
          p_unit: string;
          p_completed: boolean;
          p_exercises: unknown;
          p_source_session_id?: string | null;
          p_overload_from_session_id?: string | null;
          p_overload_summary?: unknown;
          p_weight_moved?: number | null;
          p_healthkit_workout_uuid?: string | null;
        };
        Returns: string;
      };
      start_lift_session: {
        Args: {
          p_muscle_keys: string[];
          p_unit?: string;
        };
        Returns: string;
      };
      set_lift_session_post: {
        Args: { p_session_id: string; p_post_id: string | null };
        Returns: null;
      };
      /** Swaps the picture on an already-posted workout proof card. Owner-scoped, names the check-in. */
      repair_checkin_workout_card: {
        Args: {
          p_checkin_id: string;
          p_proof_id: string;
          p_url: string;
          p_card_version: number;
        };
        Returns: unknown;
      };
      /** Fills empty screenshot health on an existing check-in. Service role only. Never clears the photo. */
      backfill_ocr_checkin_health: {
        Args: {
          p_checkin_id: string;
          p_proof_id: string;
          p_health: Record<string, unknown>;
        };
        Returns: { ok: boolean; checkin_id: string; proof_id: string };
      };
      get_my_profile: {
        Args: Record<string, never>;
        Returns: Profile | null;
      };
      friend_count: {
        Args: { p_user_id: string };
        Returns: number;
      };
      open_high_five_conversation: {
        Args: { p_challenge_id: string; p_member_ids: string[] };
        Returns: unknown;
      };
      tick_user_grants: {
        Args: Record<string, never>;
        Returns: { ok: boolean; grants: unknown[]; streak: number };
      };
      notify_bob_on_open_self: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      ping_app_open: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      is_official_viewer: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      admin_pulse: {
        Args: { p_range?: string };
        Returns: Record<string, unknown>;
      };
      admin_pulse_list: {
        Args: { p_metric: string; p_range?: string };
        Returns: unknown;
      };
      admin_wallets: {
        Args: Record<string, never>;
        Returns: unknown;
      };
      accept_legal: {
        Args: { p_tos: boolean; p_privacy: boolean; p_skill: boolean };
        Returns: { ok: boolean; tos_version: string; privacy_version: string; accepted_at: string };
      };
      complete_tutorial: {
        Args: Record<string, never>;
        Returns: string | null;
      };
      replay_tutorial: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      set_create_tour_opt_out: {
        Args: { p_opt_out: boolean };
        Returns: string | null;
      };
      set_official_pitch_dismissed: {
        Args: { p_challenge_id: string };
        Returns: string | null;
      };
      notify_story_shared: {
        Args: { p_story_id: string; p_recipient_id: string };
        Returns: undefined;
      };
      mark_coin_balance_shown: {
        Args: Record<string, never>;
        Returns: number;
      };
      mark_bucks_balance_shown: {
        Args: Record<string, never>;
        Returns: number;
      };
      flag_challenge_proof: {
        Args: { p_post_id: string; p_reason?: string | null };
        Returns: { ok: boolean; hidden?: boolean; flag_count?: number };
      };
      join_challenge: {
        Args: {
          p_challenge_id: string;
          p_roster_role?: string;
          p_scoring_lane?: string | null;
          p_self_moderator?: boolean;
        };
        Returns: { ok: boolean; challenge_id: string; prize_pool: number };
      };
      geo_cash_gate: {
        Args: {
          p_action: string;
          p_challenge_id?: string | null;
          p_precise_region?: string | null;
        };
        Returns: { allowed: boolean; bucket: string; reason: string; copy: string };
      };
      leave_challenge: {
        Args: { p_challenge_id: string };
        Returns: {
          ok: boolean;
          challenge_id?: string;
          already_left?: boolean;
          refunded?: number;
          prize_pool?: number;
        };
      };
      tick_official_series: {
        Args: Record<string, never>;
        Returns: { ok: boolean };
      };
      official_coin_roll_windows: {
        Args: Record<string, never>;
        Returns: { ok: boolean; rolled?: number; settled?: number };
      };
      official_coin_checkin: {
        Args: { p_challenge_id: string };
        Returns: Record<string, unknown>;
      };
      official_coin_checkin_day: {
        Args: { p_challenge_id: string; p_period_key: string };
        Returns: Record<string, unknown>;
      };
      ensure_official_pair_live: {
        Args: { p_checkin_id: string };
        Returns: { missing?: string | null; post_ids?: string[] };
      };
      official_coin_enroll: {
        Args: { p_user_id: string };
        Returns: { ok: boolean; added?: number; rooms?: string[]; reason?: string };
      };
      official_coin_leave: {
        Args: Record<string, never>;
        Returns: { ok: boolean; left?: number };
      };
      official_coin_rejoin: {
        Args: Record<string, never>;
        Returns: { ok: boolean; added?: number };
      };
      official_coin_checked_in_today: {
        Args: { p_user_id?: string | null };
        Returns: boolean;
      };
      tick_user_challenge_starts: {
        Args: Record<string, never>;
        Returns: { ok: boolean; went_live?: number; rolled?: number };
      };
      tick_one_user_challenge_start: {
        Args: { p_id: string };
        Returns: { ok: boolean; action?: string };
      };
      nudge_challenge_start: {
        Args: { p_challenge_id: string };
        Returns: Challenge;
      };
      apply_challenge_start: {
        Args: { p_challenge_id: string; p_starts_at: string; p_mode: string };
        Returns: {
          ok: boolean;
          challenge_id: string;
          starts_at?: string;
          ends_at?: string | null;
          length_value?: number | null;
          days_required?: number | null;
          start_roll_pending?: boolean;
        };
      };
      resolve_start_roll: {
        Args: { p_challenge_id: string; p_keep: boolean };
        Returns: Challenge;
      };
      update_user_challenge: {
        Args: { p_challenge_id: string; p_payload: Record<string, unknown> };
        Returns: Challenge;
      };
      update_official_challenge_details: {
        Args: { p_challenge_id: string; p_payload: Record<string, unknown> };
        Returns: Challenge;
      };
      list_official_joinable: {
        Args: Record<string, never>;
        Returns: Challenge[];
      };
      publish_challenge: {
        Args: { p_payload: Record<string, unknown> };
        Returns: { ok: boolean; challenge_id: string; prize_pool: number };
      };
      top_up_challenge_prize: {
        Args: { p_challenge_id: string; p_amount: number; p_request_id?: string | null };
        Returns: {
          ok: boolean;
          challenge_id: string;
          prize_pool: number;
          host_contribution: number;
          already_applied?: boolean;
        };
      };
      get_challenge_funding: {
        Args: { p_challenge_id: string };
        Returns: {
          entry_fee: number;
          host_contribution: number;
          entry_fees_collected: number;
          prize_total: number;
          currency: string;
        };
      };
      refund_pre_start: {
        Args: { p_challenge_id: string; p_user_id?: string };
        Returns: { ok: boolean; already_refunded?: boolean; refunded?: number };
      };
      mark_challenge_started: {
        Args: { p_challenge_id: string };
        Returns: { ok: boolean; already_started?: boolean; official_started_at: string };
      };
      eliminate_participant: {
        Args: { p_challenge_id: string; p_user_id: string };
        Returns: { ok: boolean; already_eliminated?: boolean; prize_pool_unchanged?: boolean };
      };
      close_challenge_for_judging: {
        Args: { p_challenge_id: string };
        Returns: {
          ok?: boolean;
          challenge_id?: string;
          status?: string;
          judging_started_at?: string;
          distributable_at?: string;
        };
      };
      ensure_challenge_judging: {
        Args: { p_challenge_id: string };
        Returns: {
          ok?: boolean;
          challenge_id?: string;
          status?: string;
          judging_started_at?: string;
          distributable_at?: string;
        };
      };
      distribute_challenge: {
        Args: { p_challenge_id: string };
        Returns: { ok: boolean; paid?: number; solo_forfeit?: boolean; distributed_at?: string };
      };
      sync_challenge_statuses: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      get_challenge_settlement: {
        Args: { p_challenge_id: string };
        Returns: ChallengeSettlementView | null;
      };
      settle_ended_challenge: {
        Args: { p_challenge_id: string };
        Returns: ChallengeSettlementView;
      };
      tick_settlements: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      settle_challenge: {
        Args: { p_challenge_id: string };
        Returns: ChallengeSettlementView;
      };
      log_workout: {
        Args: {
          p_challenge_id: string;
          p_submission_date?: string;
          p_pre_selfie_url?: string;
          p_post_selfie_url?: string;
          p_hr_monitor_url?: string;
          p_notes?: string | null;
          p_task_ids?: string[];
          p_proof_parts?: unknown;
          p_health_workout_id?: string | null;
        };
        Returns: WorkoutSubmission & { days_completed: number };
      };
      log_health_workout: {
        Args: {
          p_challenge_id: string;
          p_health_workout_id: string;
          p_submission_date?: string;
          p_notes?: string | null;
        };
        Returns: WorkoutSubmission & { days_completed: number };
      };
      save_checkin_proof: {
        Args: {
          p_challenge_id: string;
          p_proof_id?: string | null;
          p_proof_part?: unknown;
          p_health_workout_id?: string | null;
          p_notes?: string | null;
          p_extra_media?: string[] | null;
          p_clear_proof?: boolean;
          p_for_user_id?: string | null;
        };
        Returns: Record<string, unknown>;
      };
      submit_checkin: {
        Args: { p_challenge_id: string; p_for_user_id?: string | null };
        Returns: Record<string, unknown>;
      };
      appoint_challenge_moderator: {
        Args: { p_challenge_id: string; p_user_id: string };
        Returns: Record<string, unknown>;
      };
      remove_challenge_moderator: {
        Args: { p_challenge_id: string; p_user_id: string };
        Returns: Record<string, unknown>;
      };
      host_adjust_board_days: {
        Args: { p_challenge_id: string; p_user_id: string };
        Returns: Record<string, unknown>;
      };
      host_adjust_checkin: {
        Args: {
          p_challenge_id: string;
          p_user_id: string;
          p_action: string;
          p_period_start: string;
        };
        Returns: Record<string, unknown>;
      };
      host_adjust_checkin_batch: {
        Args: {
          p_challenge_id: string;
          p_action: string;
          p_items: unknown;
        };
        Returns: Record<string, unknown>;
      };
      is_official_ops: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      host_add_participant: {
        Args: {
          p_challenge_id: string;
          p_user_id: string;
        };
        Returns: Record<string, unknown>;
      };
      host_remove_participant: {
        Args: {
          p_challenge_id: string;
          p_user_id: string;
        };
        Returns: Record<string, unknown>;
      };
      host_adjust_score: {
        Args: {
          p_challenge_id: string;
          p_user_id: string;
          p_kind: 'points' | 'qty';
          p_value: number;
        };
        Returns: Record<string, unknown>;
      };
      official_add_participant: {
        Args: {
          p_challenge_id: string;
          p_user_id: string;
          p_buy_in: 'charge' | 'house' | 'none';
        };
        Returns: Record<string, unknown>;
      };
      official_remove_participant: {
        Args: {
          p_challenge_id: string;
          p_user_id: string;
          p_mode: 'out_of_pot' | 'leave_room';
        };
        Returns: Record<string, unknown>;
      };
      set_participant_scoring_lane: {
        Args: { p_challenge_id: string; p_user_id: string; p_lane: string };
        Returns: Record<string, unknown>;
      };
      publish_scoring_change: {
        Args: { p_challenge_id: string; p_config: unknown; p_summary?: string | null };
        Returns: Record<string, unknown>;
      };
      cancel_challenge: {
        Args: { p_challenge_id: string };
        Returns: { ok: boolean };
      };
      mark_challenge_judging: {
        Args: { p_challenge_id: string };
        Returns: Challenge;
      };
      refresh_participant_progress: {
        Args: { p_challenge_id: string; p_user_id: string };
        Returns: number;
      };
      transfer_coins: {
        Args: { p_recipient_id: string; p_amount: number };
        Returns: CoinTransfer;
      };
      send_coins: {
        Args: { p_to_user_id: string; p_amount: number; p_note?: string | null };
        Returns: CoinTransfer;
      };
      transfer_funds: {
        Args: {
          p_to_user: string;
          p_amount: number;
          p_currency?: string;
          p_reason?: string;
          p_reference_id?: string | null;
        };
        Returns: CoinTransfer;
      };
      create_callout: {
        Args: {
          p_opponent_id: string;
          p_amount: number;
          p_currency: string;
          p_win_condition: string;
          p_deadline: string;
          p_proofs?: unknown;
          p_format?: string;
        };
        Returns: Callout;
      };
      accept_callout: {
        Args: { p_callout_id: string };
        Returns: Callout;
      };
      decline_callout: {
        Args: { p_callout_id: string };
        Returns: Callout;
      };
      submit_callout_result: {
        Args: { p_callout_id: string; p_winner_id: string };
        Returns: Callout;
      };
      expire_pending_callouts: {
        Args: Record<string, never>;
        Returns: number;
      };
      cancel_callout: {
        Args: { p_callout_id: string };
        Returns: Callout;
      };
      invite_callout_observer: {
        Args: { p_callout_id: string; p_user_id: string };
        Returns: CalloutObserver;
      };
      mark_notifications_read: {
        Args: { p_ids?: string[] | null };
        Returns: number;
      };
      mark_notification_read: {
        Args: { p_id: string };
        Returns: number;
      };
      mark_all_notifications_read: {
        Args: Record<string, never>;
        Returns: number;
      };
      invite_to_challenge: {
        Args: { p_challenge_id: string; p_invitee_id: string };
        Returns: ChallengeInvite;
      };
      get_or_create_direct_conversation: {
        Args: { p_other_user_id: string };
        Returns: {
          id: string;
          is_group: boolean;
          challenge_id: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      create_group_conversation: {
        Args: { p_member_ids: string[] };
        Returns: {
          id: string;
          is_group: boolean;
          challenge_id: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      create_challenge_invite: {
        Args: { p_challenge_id: string };
        Returns: CreateChallengeInviteResult;
      };
      mint_challenge_invite_link: {
        Args: { p_challenge_id: string };
        Returns: CreateChallengeInviteResult;
      };
      accept_challenge_invite: {
        Args: { p_token: string };
        Returns: AcceptChallengeInviteResult;
      };
      decline_challenge_invite: {
        Args: { p_token: string };
        Returns: { ok: boolean; challenge_id: string };
      };
      user_can_access_challenge: {
        Args: { p_challenge_id: string; p_user_id?: string };
        Returns: boolean;
      };
      challenge_available_in_jurisdiction: {
        Args: { p_challenge_id: string; p_user_id?: string };
        Returns: boolean;
      };
      challenge_access_reason: {
        Args: { p_challenge_id: string };
        Returns: string;
      };
      lifetime_earnings: {
        Args: { p_user_id: string };
        Returns: { coins: number; bucks: number; callout_wins: number }[];
      };
      evaluate_badges: {
        Args: Record<string, never>;
        Returns: {
          newly_awarded: { key: string; title: string; coin_reward: number }[];
        };
      };
      search_people: {
        Args: { p_query: string };
        Returns: PublicProfile[];
      };
      register_push_token: {
        Args: { p_token: string; p_platform?: string | null };
        Returns: undefined;
      };
      notify_challenge_checkin: {
        Args: { p_challenge_id: string; p_actor_id: string; p_post_id?: string | null };
        Returns: undefined;
      };
      notify_friends_of_new_challenge: {
        Args: { p_challenge_id: string };
        Returns: undefined;
      };
      ensure_friend_request_notification: {
        Args: { p_to_user_id: string };
        Returns: undefined;
      };
      clear_push_token: {
        Args: { p_token: string };
        Returns: undefined;
      };
      set_challenge_live_mute: {
        Args: { p_challenge_id: string; p_mute: string };
        Returns: string;
      };
      notify_my_profile_gate: {
        Args: { p_missing?: string | null };
        Returns: string | null;
      };
      report_post: {
        Args: { p_post_id: string; p_reason: string };
        Returns: undefined;
      };
      can_post_on_profile: {
        Args: { p_host_id: string };
        Returns: boolean;
      };
      remove_post_from_wall: {
        Args: { p_post_id: string };
        Returns: undefined;
      };
      block_user: {
        Args: { p_target: string };
        Returns: undefined;
      };
      unblock_user: {
        Args: { p_target: string };
        Returns: undefined;
      };
      blocked_peer_ids: {
        Args: Record<string, never>;
        Returns: string[];
      };
      soft_delete_post: {
        Args: { p_post_id: string };
        Returns: undefined;
      };
      enqueue_checkin_reminders: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      enqueue_profile_reminders: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      bob_participant_rank: {
        Args: { p_challenge_id: string; p_user_id: string };
        Returns: number | null;
      };
      set_participation_profile_visibility: {
        Args: { p_challenge_id: string; p_visibility: string };
        Returns: undefined;
      };
      set_challenge_proof_place: {
        Args: {
          p_challenge_id: string;
          p_proof_id: string;
          p_label: string;
          p_place_id: string | null;
          p_lat: number;
          p_lng: number;
          p_radius_m: number;
        };
        Returns: undefined;
      };
      get_challenge_proof_places: {
        Args: { p_challenge_id: string };
        Returns: unknown;
      };
      submit_location_proof: {
        Args: {
          p_challenge_id: string;
          p_proof_id: string;
          p_lat: number;
          p_lng: number;
          p_accuracy_m: number | null;
        };
        Returns: unknown;
      };
      set_challenge_profile_visibility: {
        Args: { p_challenge_id: string; p_visibility: string };
        Returns: undefined;
      };
      create_circle: {
        Args: {
          p_name: string;
          p_focus: string;
          p_description?: string | null;
          p_banner_url?: string | null;
          p_visibility?: string | null;
        };
        Returns: {
          id: string;
          created_by: string;
          name: string;
          focus: string;
          description: string | null;
          banner_url: string | null;
          visibility: 'friends' | 'friends_of_friends' | 'public';
          created_at: string;
          updated_at: string;
        };
      };
      invite_to_circle: {
        Args: { p_circle_id: string; p_invitee_ids: string[]; p_post_to_feed?: boolean };
        Returns: number;
      };
      accept_circle_invite: {
        Args: { p_circle_id: string };
        Returns: undefined;
      };
      decline_circle_invite: {
        Args: { p_circle_id: string };
        Returns: undefined;
      };
      leave_circle: {
        Args: { p_circle_id: string };
        Returns: undefined;
      };
      remove_circle_member: {
        Args: { p_circle_id: string; p_user_id: string };
        Returns: undefined;
      };
      circle_member_count: {
        Args: { p_circle_id: string };
        Returns: number;
      };
      can_join_circle: {
        Args: { p_circle_id: string; p_user_id: string };
        Returns: boolean;
      };
      list_circle_pins: {
        Args: { p_circle_id: string };
        Returns: Array<{
          circle_id: string;
          challenge_id: string;
          pinned_by: string;
          sort_index: number;
          pinned_at: string;
          title: string | null;
          cover_image_url: string | null;
          status: string | null;
          created_by: string | null;
          visibility: string | null;
          prize_pool: number | null;
          buy_in_amount: number | null;
          currency: string | null;
          is_official: boolean | null;
          starts_at: string | null;
          timezone: string | null;
        }>;
      };
      pin_challenge_to_circle: {
        Args: { p_circle_id: string; p_challenge_id: string };
        Returns: undefined;
      };
      unpin_circle_challenge: {
        Args: { p_circle_id: string; p_challenge_id: string };
        Returns: undefined;
      };
      reorder_circle_pins: {
        Args: { p_circle_id: string; p_challenge_ids: string[] };
        Returns: undefined;
      };
      share_challenge_to_circle: {
        Args: { p_circle_id: string; p_challenge_id: string; p_caption?: string | null };
        Returns: string;
      };
      notify_interests_skipped: {
        Args: Record<string, never>;
        Returns: string | null;
      };
      official_dob_status: {
        Args: { p_uid: string };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
