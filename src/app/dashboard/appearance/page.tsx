import { AppearanceSettings } from '@/components/dashboard/appearance-settings';
import { getDashboardContext } from '@/lib/dashboard/workspace';
import { getPublishedPostsForWorkspace } from '@/lib/db/local-db';

export const dynamic = 'force-dynamic';

export default async function DashboardAppearancePage() {
  const { activeWorkspace } = await getDashboardContext();
  if (!activeWorkspace) return null;

  const publishedPosts = await getPublishedPostsForWorkspace(
    activeWorkspace.id,
    { limit: 2 }
  );

  return (
    <AppearanceSettings
      key={`${activeWorkspace.id}-${activeWorkspace.name}-${activeWorkspace.brand_color}`}
      workspace={activeWorkspace}
      recentPosts={publishedPosts.map((p) => ({
        id: p.id,
        title: p.title,
        tag: p.tag,
        body_markdown: p.body_markdown,
        published_at: p.published_at,
      }))}
    />
  );
}
