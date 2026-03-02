import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Pencil,
  Trash2,
  Plus,
  Tag,
} from 'lucide-react';
import type { Annotation } from '../../types/database';

interface AnnotationMarkerProps {
  annotations: Annotation[];
  projectId: string;
  onUpdate: () => void;
}

interface AnnotationFormData {
  date: string;
  label: string;
  type: 'manual' | 'algorithm_update';
  color: string;
}

const DEFAULT_COLORS = ['#6366F1', '#EF4444', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6', '#06B6D4'];

export function AnnotationMarker({ annotations, projectId, onUpdate }: AnnotationMarkerProps) {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [form, setForm] = useState<AnnotationFormData>({
    date: new Date().toISOString().split('T')[0],
    label: '',
    type: 'manual',
    color: '#6366F1',
  });

  function openCreate() {
    setEditingId(null);
    setSaveError(null);
    setForm({
      date: new Date().toISOString().split('T')[0],
      label: '',
      type: 'manual',
      color: '#6366F1',
    });
    setModalOpen(true);
  }

  function openEdit(annotation: Annotation) {
    setEditingId(annotation.id);
    setSaveError(null);
    setForm({
      date: annotation.date,
      label: annotation.label,
      type: annotation.type,
      color: annotation.color,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!user || !form.label.trim()) return;
    setSaving(true);

    try {
      if (editingId) {
        const { error } = await supabase
          .from('annotations')
          .update({
            date: form.date,
            label: form.label.trim(),
            type: form.type,
            color: form.color,
          })
          .eq('id', editingId);
        if (error) {
          console.error('Error updating annotation:', error);
          setSaveError('Failed to save annotation. Please try again.');
          return;
        }
      } else {
        const { error } = await supabase.from('annotations').insert({
          user_id: user.id,
          project_id: projectId,
          date: form.date,
          label: form.label.trim(),
          type: form.type,
          color: form.color,
        });
        if (error) {
          console.error('Error creating annotation:', error);
          setSaveError('Failed to save annotation. Please try again.');
          return;
        }
      }

      setSaveError(null);
      setModalOpen(false);
      onUpdate();
    } catch (err) {
      console.error('Error saving annotation:', err);
      setSaveError('Failed to save annotation. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      const { error } = await supabase.from('annotations').delete().eq('id', id);
      if (error) {
        console.error('Error deleting annotation:', error);
        setSaveError('Failed to delete annotation. Please try again.');
        return;
      }
      setSaveError(null);
      setExpandedId(null);
      onUpdate();
    } catch (err) {
      console.error('Error deleting annotation:', err);
      setSaveError('Failed to delete annotation. Please try again.');
    }
  }

  return (
    <div>
      {/* Annotation List + Add Button */}
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-text-primary flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5" />
          Annotations
        </h4>
        <button
          onClick={openCreate}
          className="flex items-center gap-1 text-xs text-accent hover:text-accent-hover transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>

      {saveError && (
        <p className="text-xs text-rank-down mb-2">{saveError}</p>
      )}

      {annotations.length === 0 ? (
        <p className="text-xs text-text-muted">No annotations yet. Add one to mark important events.</p>
      ) : (
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {annotations.map(ann => (
            <div key={ann.id}>
              <button
                onClick={() => setExpandedId(expandedId === ann.id ? null : ann.id)}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-background-tertiary transition-colors text-left"
              >
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: ann.color }}
                />
                <span className="text-xs font-medium text-text-primary truncate flex-1">{ann.label}</span>
                <span className="text-xs text-text-muted">{new Date(ann.date).toLocaleDateString()}</span>
              </button>

              {expandedId === ann.id && (
                <div className="ml-5 mt-1 flex items-center gap-1.5 pb-1">
                  <span className={`px-1.5 py-0.5 rounded text-xs ${
                    ann.type === 'algorithm_update'
                      ? 'bg-rank-down/10 text-rank-down'
                      : 'bg-accent/10 text-accent'
                  }`}>
                    {ann.type === 'algorithm_update' ? 'Algorithm' : 'Manual'}
                  </span>
                  <button
                    onClick={() => openEdit(ann)}
                    className="p-1 text-text-muted hover:text-accent transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleDelete(ann.id)}
                    className="p-1 text-text-muted hover:text-rank-down transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal.Root isOpen={modalOpen} onClose={() => setModalOpen(false)} size="sm">
        <Modal.Header title={editingId ? 'Edit Annotation' : 'Add Annotation'} />
        <Modal.Body>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Label</label>
              <input
                type="text"
                value={form.label}
                onChange={e => setForm(prev => ({ ...prev, label: e.target.value }))}
                placeholder="e.g. Site redesign launched"
                className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))}
                className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary focus:ring-2 focus:ring-accent focus:border-transparent text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Type</label>
              <div className="flex gap-2">
                {(['manual', 'algorithm_update'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setForm(prev => ({ ...prev, type }))}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                      form.type === type
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-border-subtle bg-background-tertiary text-text-secondary hover:border-accent/50'
                    }`}
                  >
                    {type === 'manual' ? 'Manual' : 'Algorithm Update'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Color</label>
              <div className="flex items-center gap-2">
                {DEFAULT_COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => setForm(prev => ({ ...prev, color: c }))}
                    className={`w-7 h-7 rounded-full border-2 transition-all ${
                      form.color === c ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <input
                  type="color"
                  value={form.color}
                  onChange={e => setForm(prev => ({ ...prev, color: e.target.value }))}
                  className="w-7 h-7 rounded-full cursor-pointer bg-transparent border border-border-subtle"
                />
              </div>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          {saveError && <p className="text-xs text-rank-down mr-auto">{saveError}</p>}
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} loading={saving} disabled={!form.label.trim()}>
            {editingId ? 'Update' : 'Add'}
          </Button>
        </Modal.Footer>
      </Modal.Root>
    </div>
  );
}
