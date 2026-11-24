import { useLocalSearchParams } from "expo-router";

import { GameDetailScreen } from "../../features/library/game-detail-screen";

export default function GameDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <GameDetailScreen id={id} />;
}
