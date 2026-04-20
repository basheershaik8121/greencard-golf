'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Badge, Skeleton } from '@/components/ui';
import { useUser } from '@/hooks/useUser';
import { createClient } from '@/lib/supabase/client';
import { Heart, Check, ExternalLink } from 'lucide-react';

export default function CharityPage() {
  const { user, profile, refetchProfile } = useUser();
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [contribution, setContribution] = useState(10);
  const supabase = createClient();

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase.from('charities').select('*').eq('is_active', true).order('name');
      setCharities(data || []);
      setLoading(false);
    }
    fetch();
  }, [supabase]);

  useEffect(() => {
    if (profile) {
      setSelectedId(profile.selected_charity_id);
      setContribution(profile.charity_contribution_pct || 10);
    }
  }, [profile]);

  const handleSelect = async (charityId) => {
    setSaving(true);
    try {
      await fetch('/api/charities/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ charity_id: charityId, contribution_pct: contribution }),
      });
      setSelectedId(charityId);
      refetchProfile();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleContributionChange = async (pct) => {
    setContribution(pct);
    if (selectedId) {
      await fetch('/api/charities/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ charity_id: selectedId, contribution_pct: pct }),
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-48" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading">
          Choose Your <span className="text-rose-400">Charity</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Select a charity to receive a portion of your subscription contribution.
        </p>
      </div>

      {/* Contribution slider */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">Contribution Percentage</h3>
          <span className="text-2xl font-bold font-heading text-emerald-400">{contribution}%</span>
        </div>
        <input
          type="range"
          min={10}
          max={100}
          step={5}
          value={contribution}
          onChange={(e) => handleContributionChange(parseInt(e.target.value))}
          className="w-full accent-emerald-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>10% (min)</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </Card>

      {/* Charity cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        {charities.map((charity, i) => {
          const isSelected = selectedId === charity.id;

          return (
            <motion.div
              key={charity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card
                className={`relative cursor-pointer transition-all ${
                  isSelected ? '!border-emerald-500/50 glow-emerald' : ''
                }`}
                onClick={() => !saving && handleSelect(charity.id)}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-white" />
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                    <Heart className="w-6 h-6 text-rose-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white text-sm">{charity.name}</h3>
                    <Badge variant="default" className="mt-1">{charity.category}</Badge>
                  </div>
                </div>

                <p className="text-gray-400 text-xs leading-relaxed mb-3 line-clamp-2">
                  {charity.description}
                </p>

                {charity.website_url && (
                  <a
                    href={charity.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                  >
                    Learn more <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
