// Tier-ready configuration: every paid capability is gated behind a tier flag.
// Launch tier is "free": everything is unlocked at 100% for growth.
export type Tier = 'free-launch' | 'premium';

export const TIERS: Record<Tier, { premiumFeaturesOn: boolean; label: string }> = {
  'free-launch': { premiumFeaturesOn: true, label: 'Free Launch Edition' },
  premium: { premiumFeaturesOn: true, label: 'Premium' },
};

export const ACTIVE_TIER: Tier = 'free-launch';

export const isUnlocked = (_feature: string) => TIERS[ACTIVE_TIER].premiumFeaturesOn;
