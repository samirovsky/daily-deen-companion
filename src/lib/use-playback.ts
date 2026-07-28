import { useEffect, useState } from "react";
import { getPlayback, subscribePlayback, type PlaybackState } from "./recitation";

export function usePlayback(): PlaybackState {
  const [state, setState] = useState<PlaybackState>(getPlayback());
  useEffect(() => subscribePlayback(setState), []);
  return state;
}
