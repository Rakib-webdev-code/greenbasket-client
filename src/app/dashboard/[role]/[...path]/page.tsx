import ComingSoon from '@/components/ComingSoon';

export default async function DashboardComingSoonPage({ params }: { params: Promise<{ role: string; path: string[] }> }) {
  const { path } = await params;
  const title = path.at(-1)?.split('-').map((part) => part[0]?.toUpperCase() + part.slice(1)).join(' ') ?? 'Dashboard section';
  return <ComingSoon title={title} />;
}
