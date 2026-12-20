import PaymentResultPage from "@/components/PaymentResultPage";

export default async function PaymentCancelRoute({
  searchParams,
}: {
  searchParams: Promise<{ tranId?: string }>;
}) {
  const { tranId } = await searchParams;
  return <PaymentResultPage kind="cancel" tranId={tranId} />;
}
