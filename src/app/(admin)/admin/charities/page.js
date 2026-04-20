'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Modal, Input, Badge, Skeleton, EmptyState } from '@/components/ui';
import { Heart, Plus, Edit3, Trash2, ExternalLink } from 'lucide-react';

export default function AdminCharitiesPage() {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', description: '', long_description: '', category: '', website_url: '',
  });
  const [saving, setSaving] = useState(false);

  const fetchCharities = async () => {
    const res = await window.fetch('/api/charities');
    if (res.ok) setCharities(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchCharities(); }, []);

  const resetForm = () => {
    setFormData({ name: '', description: '', long_description: '', category: '', website_url: '' });
    setEditingId(null);
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const url = editingId ? `/api/charities/${editingId}` : '/api/charities';
      const method = editingId ? 'PUT' : 'POST';
      await window.fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      setShowForm(false);
      resetForm();
      fetchCharities();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (charity) => {
    setFormData({
      name: charity.name || '',
      description: charity.description || '',
      long_description: charity.long_description || '',
      category: charity.category || '',
      website_url: charity.website_url || '',
    });
    setEditingId(charity.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this charity?')) return;
    await window.fetch(`/api/charities/${id}`, { method: 'DELETE' });
    fetchCharities();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-40" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading">
            Manage <span className="text-rose-400">Charities</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">{charities.length} active charities</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus className="w-4 h-4" /> Add Charity
        </Button>
      </div>

      {/* Form modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); resetForm(); }}
        title={editingId ? 'Edit Charity' : 'Add Charity'}
      >
        <div className="space-y-4">
          <Input
            id="charity-name"
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            id="charity-category"
            label="Category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            placeholder="e.g., Environment, Health, Education"
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-300">Short Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-emerald-500/50 transition-all resize-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-300">Long Description</label>
            <textarea
              value={formData.long_description}
              onChange={(e) => setFormData({ ...formData, long_description: e.target.value })}
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-emerald-500/50 transition-all resize-none"
            />
          </div>
          <Input
            id="charity-website"
            label="Website URL"
            value={formData.website_url}
            onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
            placeholder="https://"
          />
          <Button onClick={handleSubmit} loading={saving} className="w-full">
            {editingId ? 'Update Charity' : 'Add Charity'}
          </Button>
        </div>
      </Modal>

      {/* Charity cards */}
      {charities.length > 0 ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {charities.map((charity, i) => (
            <motion.div
              key={charity.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                      <Heart className="w-5 h-5 text-rose-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-sm">{charity.name}</h3>
                      <Badge variant="default">{charity.category}</Badge>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(charity)}
                      className="p-1.5 text-gray-500 hover:text-emerald-400 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(charity.id)}
                      className="p-1.5 text-gray-500 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-400 line-clamp-2 mb-2">{charity.description}</p>
                {charity.website_url && (
                  <a
                    href={charity.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                  >
                    Visit website <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="No charities"
          description="Add your first charity to get started"
          action={
            <Button onClick={() => { resetForm(); setShowForm(true); }}>
              <Plus className="w-4 h-4" /> Add Charity
            </Button>
          }
        />
      )}
    </div>
  );
}
