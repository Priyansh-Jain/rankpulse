import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Tag, Plus, X, Pencil, Trash2 } from 'lucide-react';
import type { KeywordTag } from '../../types/database';

const TAG_COLORS = [
  '#4F7CFF', '#22C55E', '#EF4444', '#F59E0B', '#8B5CF6',
  '#EC4899', '#06B6D4', '#F97316', '#14B8A6', '#6366F1',
];

interface KeywordTagManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onTagsChanged?: () => void;
}

export function KeywordTagManager({ isOpen, onClose, onTagsChanged }: KeywordTagManagerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tags, setTags] = useState<KeywordTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [editingTag, setEditingTag] = useState<KeywordTag | null>(null);

  const loadTags = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('keyword_tags')
        .select('*')
        .eq('user_id', user.id)
        .order('name');

      if (error) {
        toast.error('Failed to load tags');
        return;
      }
      setTags(data || []);
    } catch (err) {
      console.error('Error loading tags:', err);
      toast.error('Failed to load tags');
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    if (isOpen) loadTags();
  }, [isOpen, loadTags]);

  async function handleCreateTag() {
    if (!user || !newTagName.trim()) return;
    const { error } = await supabase.from('keyword_tags').insert({
      user_id: user.id,
      name: newTagName.trim(),
      color: newTagColor,
    });
    if (error) {
      toast.error('Failed to create tag');
      return;
    }
    toast.success('Tag created');
    setNewTagName('');
    setNewTagColor(TAG_COLORS[0]);
    loadTags();
    onTagsChanged?.();
  }

  async function handleUpdateTag() {
    if (!editingTag) return;
    const { error } = await supabase
      .from('keyword_tags')
      .update({ name: editingTag.name, color: editingTag.color })
      .eq('id', editingTag.id);
    if (error) {
      toast.error('Failed to update tag');
      return;
    }
    toast.success('Tag updated');
    setEditingTag(null);
    loadTags();
    onTagsChanged?.();
  }

  async function handleDeleteTag(tagId: string) {
    const { error: junctionError } = await supabase
      .from('monitor_tags')
      .delete()
      .eq('tag_id', tagId);

    if (junctionError) {
      console.error('Failed to remove tag assignments:', junctionError);
    }

    const { error } = await supabase.from('keyword_tags').delete().eq('id', tagId);
    if (error) {
      toast.error('Failed to delete tag');
      return;
    }
    toast.success('Tag deleted');
    loadTags();
    onTagsChanged?.();
  }

  return (
    <Modal.Root isOpen={isOpen} onClose={onClose} size="md">
      <Modal.Header title="Manage Keyword Tags" />
      <Modal.Body>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="New tag name..."
              className="flex-1 px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted text-sm focus:ring-2 focus:ring-accent focus:border-transparent"
              onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
            />
            <div className="flex gap-1">
              {TAG_COLORS.slice(0, 5).map((color) => (
                <button
                  key={color}
                  onClick={() => setNewTagColor(color)}
                  className="w-6 h-6 rounded-full border-2 transition-all"
                  style={{
                    backgroundColor: color,
                    borderColor: newTagColor === color ? '#fff' : 'transparent',
                  }}
                />
              ))}
            </div>
            <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={handleCreateTag}>
              Add
            </Button>
          </div>

          <div className="space-y-2">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center justify-between px-3 py-2 bg-background-tertiary rounded-lg"
              >
                {editingTag?.id === tag.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={editingTag.name}
                      onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                      className="flex-1 px-2 py-1 bg-background-primary border border-border-subtle rounded text-text-primary text-sm"
                    />
                    <div className="flex gap-1">
                      {TAG_COLORS.slice(0, 5).map((color) => (
                        <button
                          key={color}
                          onClick={() => setEditingTag({ ...editingTag, color })}
                          className="w-5 h-5 rounded-full border-2 transition-all"
                          style={{
                            backgroundColor: color,
                            borderColor: editingTag.color === color ? '#fff' : 'transparent',
                          }}
                        />
                      ))}
                    </div>
                    <Button size="sm" onClick={handleUpdateTag}>Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingTag(null)}>Cancel</Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tag.color }} />
                      <span className="text-sm text-text-primary">{tag.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingTag(tag)}
                        className="p-1 text-text-muted hover:text-text-primary rounded transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteTag(tag.id)}
                        className="p-1 text-text-muted hover:text-rank-down rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {tags.length === 0 && !loading && (
              <p className="text-text-muted text-sm text-center py-4">
                No tags yet. Create your first tag to organize keywords.
              </p>
            )}
          </div>
        </div>
      </Modal.Body>
    </Modal.Root>
  );
}

interface TagFilterProps {
  selectedTagIds: string[];
  onSelectedTagsChange: (tagIds: string[]) => void;
}

export function TagFilter({ selectedTagIds, onSelectedTagsChange }: TagFilterProps) {
  const { user } = useAuth();
  const [tags, setTags] = useState<KeywordTag[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('keyword_tags')
      .select('*')
      .eq('user_id', user.id)
      .order('name')
      .then(({ data }) => setTags(data || []));
  }, [user]);

  if (tags.length === 0) return null;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Tag className="w-4 h-4 text-text-muted" />
      {tags.map((tag) => {
        const isSelected = selectedTagIds.includes(tag.id);
        return (
          <button
            key={tag.id}
            onClick={() => {
              onSelectedTagsChange(
                isSelected
                  ? selectedTagIds.filter((id) => id !== tag.id)
                  : [...selectedTagIds, tag.id]
              );
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all border"
            style={{
              backgroundColor: isSelected ? `${tag.color}20` : 'transparent',
              borderColor: isSelected ? tag.color : 'var(--border-subtle)',
              color: isSelected ? tag.color : 'var(--text-secondary)',
            }}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }} />
            {tag.name}
            {isSelected && <X className="w-3 h-3" />}
          </button>
        );
      })}
    </div>
  );
}

interface MonitorTagAssignerProps {
  monitorId: string;
  onChanged?: () => void;
}

export function MonitorTagAssigner({ monitorId, onChanged }: MonitorTagAssignerProps) {
  const { user } = useAuth();
  const [allTags, setAllTags] = useState<KeywordTag[]>([]);
  const [assignedTagIds, setAssignedTagIds] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from('keyword_tags').select('*').eq('user_id', user.id).order('name'),
      supabase.from('monitor_tags').select('tag_id').eq('monitor_id', monitorId),
    ]).then(([tagsRes, assignedRes]) => {
      setAllTags(tagsRes.data || []);
      setAssignedTagIds((assignedRes.data || []).map((r: { tag_id: string }) => r.tag_id));
    });
  }, [user, monitorId]);

  async function toggleTag(tagId: string) {
    const isAssigned = assignedTagIds.includes(tagId);
    if (isAssigned) {
      await supabase.from('monitor_tags').delete().eq('monitor_id', monitorId).eq('tag_id', tagId);
      setAssignedTagIds((prev) => prev.filter((id) => id !== tagId));
    } else {
      await supabase.from('monitor_tags').insert({ monitor_id: monitorId, tag_id: tagId });
      setAssignedTagIds((prev) => [...prev, tagId]);
    }
    onChanged?.();
  }

  if (allTags.length === 0) return null;

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {allTags.map((tag) => {
        const isAssigned = assignedTagIds.includes(tag.id);
        return (
          <button
            key={tag.id}
            onClick={() => toggleTag(tag.id)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-all border"
            style={{
              backgroundColor: isAssigned ? `${tag.color}20` : 'transparent',
              borderColor: isAssigned ? tag.color : 'var(--border-subtle)',
              color: isAssigned ? tag.color : 'var(--text-muted)',
            }}
          >
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: tag.color }} />
            {tag.name}
          </button>
        );
      })}
    </div>
  );
}
