import type { PostTag } from '@/types/database';

const TAG_STYLES: Record<PostTag, string> = {
  New: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Improvement: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  'Bug Fix': 'border-amber-200 bg-amber-50 text-amber-700',
};

export function TagBadge({ tag }: { tag: PostTag }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${TAG_STYLES[tag]}`}
    >
      {tag}
    </span>
  );
}
