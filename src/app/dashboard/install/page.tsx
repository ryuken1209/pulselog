import { headers } from 'next/headers';
import { InstallSnippetCard } from '@/components/dashboard/install-snippet-card';
import { getDashboardContext } from '@/lib/dashboard/workspace';

export const dynamic = 'force-dynamic';

export default async function DashboardInstallPage() {
  const { activeWorkspace } = await getDashboardContext();
  if (!activeWorkspace) return null;

  const headerList = await headers();
  const host = headerList.get('host');
  const proto = headerList.get('x-forwarded-proto') || 'http';
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (host ? `${proto}://${host}` : 'http://localhost:3000');

  return <InstallSnippetCard workspace={activeWorkspace} appUrl={appUrl} />;
}
