import { useEffect, useRef, useState } from "react";
import { DAVET } from "../davet.config";
import { v } from "./bilgi";

/** Ses yalnızca kapıya dokununca başlar; sekme gizlenince durur. */
export function useMuzik() {
  const ses = useRef<HTMLAudioElement | null>(null), [caliyor, setCaliyor] = useState(false), [var_, setVar] = useState(!!v(DAVET.muzik));
  useEffect(() => {
    if (!v(DAVET.muzik)) return;
    const s = new Audio(); s.preload = "none"; s.loop = true; s.src = v(DAVET.muzik); ses.current = s; let calardi = false;
    s.onplay = s.onpause = () => setCaliyor(!s.paused); s.onerror = () => setVar(false);
    const g = () => { if (document.hidden) { calardi = !s.paused; s.pause(); } else if (calardi) s.play().catch(() => {}); };
    document.addEventListener("visibilitychange", g);
    return () => { document.removeEventListener("visibilitychange", g); s.pause(); s.onerror = null; s.removeAttribute("src"); };
  }, []);
  const bas = () => { ses.current?.play().catch(() => {}); };
  return { varMi: var_, caliyor, bas, degistir: () => (caliyor ? ses.current?.pause() : bas()) };
}
