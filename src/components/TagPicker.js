'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

// Pulled from the real distinct values in the directories table — these are
// the categories that actually matter for directory submissions, not a
// generic invented tag taxonomy.
export const AVAILABLE_TAGS = [
  'AI Tools', 'SaaS', 'Startup', 'General', 'Developer', 'SaaS Reviews',
  'NoCode', 'Software', 'Design', 'Automation', 'Business', 'Professional',
  'Launch', 'Hackathon', 'Tech Media',
];

export default function TagPicker({ selected, onChange, max = 3 }) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const suggestions = AVAILABLE_TAGS.filter(
    (t) => !selected.includes(t) && (!normalizedQuery || t.toLowerCase().includes(normalizedQuery))
  );
  const isKnownTag = AVAILABLE_TAGS.some((t) => t.toLowerCase() === normalizedQuery);
  const isAlreadySelected = selected.some((t) => t.toLowerCase() === normalizedQuery);
  const canAddCustom = normalizedQuery && !isKnownTag && !isAlreadySelected;

  const showDropdown = isFocused && selected.length < max && (suggestions.length > 0 || canAddCustom);

  const addTag = (tag) => {
    const trimmed = tag.trim();
    if (!trimmed || selected.length >= max) return;
    if (selected.some((t) => t.toLowerCase() === trimmed.toLowerCase())) return;
    onChange([...selected, trimmed]);
    setQuery('');
  };

  const removeTag = (tag) => {
    onChange(selected.filter((t) => t !== tag));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      e.preventDefault();
      addTag(query);
    }
  };

  return (
    <div>
      {selected.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
          {selected.map((tag) => (
            <span
              key={tag}
              className="badge badge-purple"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                style={{ background: 'none', border: 'none', padding: '0', cursor: 'pointer', color: 'inherit', display: 'flex' }}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div style={{ position: 'relative' }}>
        <input
          type="text"
          className="glow-input"
          placeholder={selected.length >= max ? `Maximum of ${max} tags — remove one to add another` : `Search or type a tag... (up to ${max})`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          disabled={selected.length >= max}
          style={selected.length >= max ? { opacity: '0.6', cursor: 'not-allowed' } : undefined}
        />
        {showDropdown && (
          <div
            className="glass-panel"
            onMouseDown={(e) => e.preventDefault()}
            style={{ position: 'absolute', top: 'calc(100% + 6px)', left: '0', right: '0', zIndex: '20', padding: '6px', maxHeight: '180px', overflowY: 'auto', background: 'var(--bg-main)' }}
          >
            {suggestions.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => addTag(tag)}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 10px', background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', borderRadius: '6px', fontSize: '0.85rem' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                {tag}
              </button>
            ))}
            {canAddCustom && (
              <button
                type="button"
                onClick={() => addTag(query)}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 10px', background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                Add &quot;{query.trim()}&quot;
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
