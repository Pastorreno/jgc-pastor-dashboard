import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// ─── Types matching the 242Go Supabase schema ─────────────────────────────────

export type Level = 'seeker' | 'disciple' | 'servant' | 'leader' | 'multiplier';
export type BotMode = 'care' | 'companion' | 'coach';
export type AlertSeverity = 'yellow' | 'orange' | 'red';
export type Animal = 'lion' | 'otter' | 'retriever' | 'beaver';

export interface Profile {
  id: string;
  telegram_user_id: string;
  username: string | null;
  first_name: string;
  last_name: string | null;

  // C/C/C scores
  character_score: number;
  competency_score: number;
  consistency_score: number;
  total_score: number;

  // Pillar scores
  pillar_word: number;
  pillar_fellowship: number;
  pillar_worship: number;
  pillar_fat: number;
  pillar_stewardship: number;

  // Placement
  level: Level;
  level_number: number;
  bot_mode: BotMode;
  animal_personality: Animal;
  fat_passed: boolean;

  // Passages
  passage_welcome: string | null;
  passage_commitment: string | null;
  passage_deployment: string | null;
  passage_commission: string | null;
  passage_multiplication: string | null;
  passage_sending: string | null;

  // AI profile
  strengths: string;
  growth_areas: string;
  calling_direction: string;
  ministry_placement: string;

  created_at: string;
  updated_at: string;
}

export interface RegressionAlert {
  id: string;
  telegram_user_id: string;
  profile_id: string;
  severity: AlertSeverity;
  dimensions_flagged: string[];
  indicators: string;
  resolved: boolean;
  resolved_at: string | null;
  created_at: string;
  profiles_242go?: Pick<Profile, 'first_name' | 'last_name' | 'username' | 'level' | 'level_number'>;
}

export interface CoachingLog {
  id: string;
  profile_id: string;
  telegram_user_id: string;
  week_number: number;
  day_type: string;
  message_sent: string;
  response_received: string | null;
  response_quality: number | null;
  created_at: string;
}

// ─── Level metadata ────────────────────────────────────────────────────────────

export const LEVEL_META: Record<Level, { label: string; color: string; bg: string; number: number }> = {
  seeker:     { label: 'Seeker',     color: '#888',    bg: '#1a1a1a', number: 1 },
  disciple:   { label: 'Disciple',   color: '#ffaa00', bg: '#1a1200', number: 2 },
  servant:    { label: 'Servant',    color: '#ff6600', bg: '#1a0a00', number: 3 },
  leader:     { label: 'Leader',     color: '#cc0000', bg: '#1a0000', number: 4 },
  multiplier: { label: 'Multiplier', color: '#ff3366', bg: '#1a0010', number: 5 },
};

export const ALERT_META: Record<AlertSeverity, { label: string; color: string; bg: string; description: string }> = {
  yellow: { label: 'Yellow',  color: '#ffcc00', bg: '#1a1400', description: 'Inconsistency pattern forming' },
  orange: { label: 'Orange',  color: '#ff6600', bg: '#1a0a00', description: 'Clear regression across 2+ areas' },
  red:    { label: 'Red',     color: '#cc0000', bg: '#1a0000', description: 'Full disengagement — needs personal visit' },
};
