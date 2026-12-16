import { useEffect, useState } from "react";
import { SceneDino } from "../game/characters/SceneDino";
import type { Member } from "../schemas/game";
export function reactionPose(m: Member, finished: number) {
  return m.reactionId && m.reactionId > finished ? m.reaction : "";
}
export function scheduleIdle(event: number, end: (id: number) => void) {
  const timer = setTimeout(() => end(event), 820);
  return () => clearTimeout(timer);
}
export function LobbyDino({ m }: { m: Member }) {
  const [finished, end] = useState(0);
  const pose = reactionPose(m, finished);
  useEffect(() => {
    const event = m.reactionId;
    if (!pose || !event) return;
    return scheduleIdle(event, end);
  }, [pose, m.reactionId]);
  return (
    <SceneDino
      scene="lobby"
      key={pose ? m.reactionId : "idle"}
      id={m.dino}
      pose={pose}
      walking={!pose}
    />
  );
}
