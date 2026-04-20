'use client';

import { useState } from 'react';
import { Card, Button, Input, Badge } from '@/components/ui';
import { useUser } from '@/hooks/useUser';
import { useSubscription } from '@/hooks/useSubscription';
import { Settings, CreditCard, User, ExternalLink } from 'lucide-react';

export default function SettingsPage() {
  const { user, profile, signOut } = useUser();
  const { subscription, isActive } = useSubscription(user?.id);
  const [portalLoading, setPortalLoading] = useState(false);

  const handleManageBilling = async () => {
    setPortalLoading(true);
    try {
      const res = await fetch('/api/stripe/portal', { method: 'POST' });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } catch (err) {
      console.error(err);
    } finally {
      setPortalLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading">
          <span className="gradient-text">Settings</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1">Manage your account and subscription.</p>
      </div>

      {/* Profile */}
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <User className="w-5 h-5 text-emerald-400" />
          <h3 className="font-semibold text-white">Profile</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Full Name</label>
            <p className="text-sm text-white">{profile?.full_name || '—'}</p>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Email</label>
            <p className="text-sm text-white">{profile?.email || '—'}</p>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Role</label>
            <Badge variant={profile?.role === 'admin' ? 'gold' : 'default'}>
              {profile?.role || 'user'}
            </Badge>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Member Since</label>
            <p className="text-sm text-white">
              {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '—'}
            </p>
          </div>
        </div>
      </Card>

      {/* Subscription */}
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <CreditCard className="w-5 h-5 text-emerald-400" />
          <h3 className="font-semibold text-white">Subscription</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Status</label>
            <Badge variant={isActive ? 'success' : 'warning'}>
              {subscription?.status || 'No subscription'}
            </Badge>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Plan</label>
            <p className="text-sm text-white capitalize">{subscription?.plan || '—'}</p>
          </div>
          {subscription?.current_period_end && (
            <div>
              <label className="block text-xs text-gray-500 mb-1">Renews</label>
              <p className="text-sm text-white">
                {new Date(subscription.current_period_end).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        {isActive ? (
          <Button variant="secondary" onClick={handleManageBilling} loading={portalLoading}>
            <ExternalLink className="w-4 h-4" />
            Manage Billing
          </Button>
        ) : (
          <Button onClick={() => (window.location.href = '/#pricing')}>
            Subscribe Now
          </Button>
        )}
      </Card>

      {/* Sign out */}
      <Card>
        <Button variant="danger" onClick={signOut}>
          Sign Out
        </Button>
      </Card>
    </div>
  );
}
