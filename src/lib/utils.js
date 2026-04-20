export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(amount, currency = 'GBP') {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateLong(date) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

export function getMatchTierLabel(count) {
  if (count === 5) return 'Jackpot';
  if (count === 4) return 'Tier 2';
  if (count === 3) return 'Tier 3';
  return 'No Match';
}

export function getMatchTierColor(count) {
  if (count === 5) return 'text-yellow-400';
  if (count === 4) return 'text-emerald-400';
  if (count === 3) return 'text-blue-400';
  return 'text-gray-400';
}

export function getStatusColor(status) {
  const colors = {
    active: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
    expired: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    past_due: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    verified: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    paid: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    published: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    completed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    simulated: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  };
  return colors[status] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
}

export function generateDrawNumbers(count = 5, max = 45) {
  const numbers = new Set();
  while (numbers.size < count) {
    numbers.add(Math.floor(Math.random() * max) + 1);
  }
  return Array.from(numbers).sort((a, b) => a - b);
}

export function countMatches(userScores, winningNumbers) {
  return userScores.filter((s) => winningNumbers.includes(s)).length;
}

export function calculatePrizes(poolAmount, jackpotRollover = 0) {
  const totalPool = poolAmount + jackpotRollover;
  return {
    tier5: totalPool * 0.40,
    tier4: totalPool * 0.35,
    tier3: totalPool * 0.25,
  };
}

export function getTimeUntilNextDraw() {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const diff = nextMonth - now;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return { days, hours, minutes };
}
