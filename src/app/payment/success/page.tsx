import PaymentResultPage from "@/components/PaymentResultPage";

export default async function PaymentSuccessRoute({
  searchParams,
}: {
  searchParams: Promise<{ tranId?: string }>;
}) {
  const { tranId } = await searchParams;
  return <PaymentResultPage kind="success" tranId={tranId} />;
}
