import Stripe from 'stripe';

export const stripe = process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_xxx'
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
  : null;

export const PLANS = {
  monthly: {
    name: 'Monthly',
    price: '£9.99',
    priceId: process.env.STRIPE_PRICE_MONTHLY,
    interval: 'month',
    features: [
      'Score tracking (up to 5)',
      'Monthly draw entry',
      'Charity contributions',
      'Winner rewards',
      'Full dashboard access',
    ],
  },
  yearly: {
    name: 'Yearly',
    price: '£99.99',
    priceId: process.env.STRIPE_PRICE_YEARLY,
    interval: 'year',
    savings: 'Save £19.89',
    features: [
      'Everything in Monthly',
      '2 months free',
      'Priority support',
      'Early draw access',
      'Exclusive badges',
    ],
  },
};
