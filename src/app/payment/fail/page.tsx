import PaymentResultPage from "@/components/PaymentResultPage";

export default async function PaymentFailRoute({
  searchParams,
}: {
  searchParams: Promise<{ tranId?: string }>;
}) {
  const { tranId } = await searchParams;
  return <PaymentResultPage kind="fail" tranId={tranId} />;
}
