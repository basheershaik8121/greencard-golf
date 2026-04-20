export const APP_NAME = 'GreenCard';
export const APP_DESCRIPTION = 'Track your scores, enter monthly draws, and support charities that matter.';
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const SCORE_MIN = 1;
export const SCORE_MAX = 45;
export const MAX_SCORES = 5;

export const DRAW_TIERS = {
  5: { label: 'Jackpot', percentage: 40, color: '#f59e0b' },
  4: { label: 'Tier 2', percentage: 35, color: '#10b981' },
  3: { label: 'Tier 3', percentage: 25, color: '#3b82f6' },
};

export const MIN_CHARITY_CONTRIBUTION = 10;
export const DEFAULT_CHARITY_CONTRIBUTION = 10;
export const DRAW_POOL_PERCENTAGE = 50;

export const NAV_ITEMS = [
  { label: 'Overview', href: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Scores', href: '/dashboard/scores', icon: 'Target' },
  { label: 'Charity', href: '/dashboard/charity', icon: 'Heart' },
  { label: 'Draws', href: '/dashboard/draws', icon: 'Trophy' },
  { label: 'Winnings', href: '/dashboard/winnings', icon: 'Banknote' },
  { label: 'Settings', href: '/dashboard/settings', icon: 'Settings' },
];

export const ADMIN_NAV_ITEMS = [
  { label: 'Overview', href: '/admin', icon: 'LayoutDashboard' },
  { label: 'Users', href: '/admin/users', icon: 'Users' },
  { label: 'Subscriptions', href: '/admin/subscriptions', icon: 'CreditCard' },
  { label: 'Draws', href: '/admin/draws', icon: 'Trophy' },
  { label: 'Winners', href: '/admin/winners', icon: 'Award' },
  { label: 'Charities', href: '/admin/charities', icon: 'Heart' },
];
