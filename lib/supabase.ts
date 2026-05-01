import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder';
export const supabase = createClient(url, key);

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

// ─── Data Fetching ─────────────────────────────────────────────────────────────

export async function getProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles_242go')
    .select('*')
    .order('overall_score', { ascending: false });

  if (error) {
    console.error('Error fetching profiles:', error);
    return [];
  }

  return (data || []).map(p => ({
    id: p.id,
    telegram_user_id: String(p.telegram_user_id),
    username: p.username,
    first_name: p.first_name || 'Member',
    last_name: '', // Split or handle if needed
    character_score: p.character_score,
    competency_score: p.competency_score,
    consistency_score: p.consistency_score,
    total_score: p.overall_score,
    pillar_word: p.pillar_word || 0,
    pillar_fellowship: p.pillar_fellowship || 0,
    pillar_worship: p.pillar_worship_prayer || 0,
    pillar_fat: p.pillar_fat || 0,
    pillar_stewardship: p.pillar_stewardship || 0,
    level: p.level as Level,
    level_number: p.level_number,
    bot_mode: p.bot_mode as BotMode,
    animal_personality: (p.dominant_animal || 'retriever') as Animal,
    fat_passed: !p.fat_gate_triggered,
    passage_welcome: p.assessed_at, // Mapping assessed_at to welcome for now
    passage_commitment: null,
    passage_deployment: null,
    passage_commission: null,
    passage_multiplication: null,
    passage_sending: null,
    strengths: p.strengths || '',
    growth_areas: p.growth_areas || '',
    calling_direction: p.calling_direction || '',
    ministry_placement: p.ministry_placement || '',
    created_at: p.created_at,
    updated_at: p.updated_at,
  }));
}

export async function getAlerts(): Promise<RegressionAlert[]> {
  const { data, error } = await supabase
    .from('regression_alerts')
    .select('*, profiles_242go(first_name, last_name, username, level, level_number)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching alerts:', error);
    return [];
  }

  return (data || []).map(a => ({
    id: a.id,
    telegram_user_id: String(a.telegram_user_id),
    profile_id: '', // Joined data handles display
    severity: a.alert_level as AlertSeverity,
    dimensions_flagged: [a.dimension],
    indicators: a.trigger_reason || 'Unknown regression detected',
    resolved: a.resolved,
    resolved_at: a.resolved_at,
    created_at: a.created_at,
    profiles_242go: a.profiles_242go ? {
      first_name: a.profiles_242go.first_name || 'Member',
      last_name: a.profiles_242go.last_name || '',
      username: a.profiles_242go.username,
      level: a.profiles_242go.level as Level,
      level_number: a.profiles_242go.level_number,
    } : undefined
  }));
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
