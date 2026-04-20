'use client';

import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { Button, Card } from '@/components/ui';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { PLANS } from '@/lib/stripe';
import { APP_NAME } from '@/lib/constants';
import {
  Target, Trophy, Heart, ArrowRight, Check, Star, Sparkles,
  TrendingUp, Users, Zap, ChevronRight
} from 'lucide-react';

// ─── Animated counter ───
function Counter({ end, duration = 2, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const step = end / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [isInView, end, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ─── Hero ───
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated BG */}
      <div className="absolute inset-0 animated-gradient" />
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-emerald-400/5 rounded-full blur-2xl animate-float" style={{ animationDelay: '1.5s' }} />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center pt-24 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-8">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-sm text-emerald-300 font-medium">Launching monthly draws with real prizes</span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-5xl sm:text-6xl lg:text-7xl font-black font-heading leading-tight mb-6"
        >
          Score. <span className="gradient-text">Win.</span>{' '}
          <span className="text-amber-400">Give Back.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Track your scores, enter monthly prize draws, and make a difference with every subscription. Join a community where every round counts.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/signup">
            <Button size="xl" className="glow-emerald">
              Start Your Journey
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="/#how-it-works">
            <Button variant="secondary" size="xl">
              See How It Works
            </Button>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          className="grid grid-cols-3 gap-8 max-w-lg mx-auto mt-16"
        >
          {[
            { value: 2500, suffix: '+', label: 'Members' },
            { value: 45000, suffix: '', label: 'Prizes Won (£)' },
            { value: 12000, suffix: '', label: 'Donated (£)' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-2xl sm:text-3xl font-bold font-heading text-white">
                <Counter end={stat.value} suffix={stat.suffix} />
              </p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#030f09] to-transparent" />
    </section>
  );
}

// ─── How It Works ───
function HowItWorks() {
  const steps = [
    {
      icon: Target,
      title: 'Track Your Scores',
      description: 'Enter up to 5 scores (1-45) each month. Your latest scores automatically replace the oldest.',
      color: 'from-emerald-500 to-emerald-700',
    },
    {
      icon: Trophy,
      title: 'Enter the Draw',
      description: 'Your scores are your ticket. Match the winning numbers each month to win incredible prizes.',
      color: 'from-amber-500 to-amber-700',
    },
    {
      icon: Heart,
      title: 'Give Back',
      description: 'A minimum of 10% of your subscription goes directly to a charity you choose. Every round counts.',
      color: 'from-rose-500 to-rose-700',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 relative">
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold font-heading mb-4">
            How <span className="gradient-text">GreenCard</span> Works
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Three simple steps to start winning and making a difference.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
            >
              <Card className="text-center h-full relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mx-auto mb-5 shadow-lg`}>
                    <step.icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-xs font-bold text-gray-500">
                    {i + 1}
                  </div>
                  <h3 className="text-lg font-bold font-heading mb-2 text-white">{step.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{step.description}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Pricing ───
function Pricing() {
  return (
    <section id="pricing" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-900/5 to-transparent" />
      <div className="max-w-5xl mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold font-heading mb-4">
            Simple, <span className="gradient-text">Transparent</span> Pricing
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            One subscription, unlimited potential. Every plan includes draw entries and charity contributions.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {Object.entries(PLANS).map(([key, plan], i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
            >
              <div className={`glass-card p-8 h-full relative overflow-hidden ${key === 'yearly' ? 'border-emerald-500/30 glow-emerald' : ''}`}>
                {key === 'yearly' && (
                  <div className="absolute top-4 right-4">
                    <span className="bg-gradient-to-r from-emerald-500 to-emerald-400 text-white text-xs font-bold px-3 py-1 rounded-full">
                      BEST VALUE
                    </span>
                  </div>
                )}
                <h3 className="text-xl font-bold font-heading mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-black font-heading gradient-text">{plan.price}</span>
                  <span className="text-gray-500 text-sm">/{plan.interval}</span>
                </div>
                {plan.savings && (
                  <p className="text-emerald-400 text-sm font-medium mb-4">{plan.savings}</p>
                )}
                {!plan.savings && <div className="mb-4" />}

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-gray-300">
                      <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link href="/signup">
                  <Button
                    variant={key === 'yearly' ? 'primary' : 'secondary'}
                    size="lg"
                    className="w-full"
                  >
                    Get Started
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Charity Impact ───
function CharityImpact() {
  return (
    <section id="charities" className="py-24 relative">
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold font-heading mb-4">
            Making a <span className="text-amber-400">Real Impact</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Every subscription contributes to charities you care about. Choose where your impact goes.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: 'Green Future Foundation', category: 'Environment', icon: '🌱', raised: '£4,200' },
            { name: 'Youth Sports Alliance', category: 'Sports', icon: '⚽', raised: '£3,800' },
            { name: 'Mental Health Matters', category: 'Health', icon: '🧠', raised: '£2,950' },
            { name: 'Clean Water Initiative', category: 'Humanitarian', icon: '💧', raised: '£2,100' },
            { name: 'Education First', category: 'Education', icon: '📚', raised: '£1,800' },
          ].map((charity, i) => (
            <motion.div
              key={charity.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{charity.icon}</span>
                  <div>
                    <h4 className="font-semibold text-white text-sm">{charity.name}</h4>
                    <p className="text-xs text-gray-500">{charity.category}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Raised</span>
                  <span className="text-sm font-bold text-emerald-400">{charity.raised}</span>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA ───
function CTA() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/30 via-emerald-800/20 to-emerald-900/30" />
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Star className="w-10 h-10 text-amber-400 mx-auto mb-6" />
          <h2 className="text-3xl sm:text-4xl font-bold font-heading mb-4">
            Ready to Start <span className="gradient-text">Winning</span>?
          </h2>
          <p className="text-gray-400 mb-8 max-w-lg mx-auto">
            Join thousands of members who track scores, win prizes, and give back to charities every month.
          </p>
          <Link href="/signup">
            <Button size="xl" className="glow-emerald">
              Join GreenCard Today
              <Zap className="w-5 h-5" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Page ───
export default function HomePage() {
  return (
    <main className="flex-1">
      <Header />
      <Hero />
      <HowItWorks />
      <Pricing />
      <CharityImpact />
      <CTA />
      <Footer />
    </main>
  );
}
