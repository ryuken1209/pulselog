import { PostsManager } from '@/components/dashboard/posts-manager';
import { getDashboardContext } from '@/lib/dashboard/workspace';
import { getPostsForWorkspace } from '@/lib/db/local-db';

export const dynamic = 'force-dynamic';

export default async function DashboardPostsPage() {
  const { activeWorkspace } = await getDashboardContext();
  if (!activeWorkspace) return null;

  const posts = await getPostsForWorkspace(activeWorkspace.id);

  return <PostsManager workspaceId={activeWorkspace.id} posts={posts} />;
}
