import RideRoomClient from "@/components/features/RideRoomClient";

export default async function RideRoomPage({ params }) {
  const { roomId } = await params;
  return <RideRoomClient roomCode={roomId} />;
}
