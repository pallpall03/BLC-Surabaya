import DetailLokasi from "../../DetailLokasi";

export default async function HalamanDetailLokasi({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DetailLokasi id={id} />;
}
