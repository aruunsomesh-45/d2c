import TrackPage from "../track/page";

export default function OrdersPage() {
  return <TrackPage searchParams={Promise.resolve({})} />;
}
