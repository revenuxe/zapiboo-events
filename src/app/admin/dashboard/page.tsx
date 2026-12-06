import AdminDashboard from '@/views/admin.dashboard';
import { requireAdmin } from '@/integrations/supabase/server';
import { pageMetadata } from '@/lib/metadata';
export const metadata = pageMetadata('/admin/dashboard', 'Event Administration | Zapiboo', 'Manage celebration enquiries, event plans, follow-ups and customers.', true);
export default async function Page() {
  await requireAdmin();
  return <AdminDashboard />;
}
