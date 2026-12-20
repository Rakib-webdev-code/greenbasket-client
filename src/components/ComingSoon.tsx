import { EmptyState } from "@/components/CatalogUI";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[1280px] items-center justify-center px-4 py-12 md:px-8">
      <EmptyState
        title={`${title} is coming soon`}
        description="This dashboard section is being prepared. You can keep using the sections in your navigation."
      />
    </div>
  );
}
