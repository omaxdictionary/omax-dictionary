import { useState } from "react";
import { LanguageShowcase } from "@/components/LanguageShowcase";
import omarBanner from "@/assets/omar-banner.jpg.asset.json";

/** Replaceable video slot: drop a file at /media/auth/auth-intro.mp4. Missing video falls back to the poster. */
export function AuthMedia({ caption, showcase = "none" }: { caption: string; showcase?: "full" | "compact" | "none" }) {
  const [failed, setFailed] = useState(false);
  const useOwnerBanner = showcase !== "full";
  const poster = useOwnerBanner ? (omarBanner as { url: string }).url : undefined;
  return (
    <div className="relative overflow-hidden rounded-2xl border bg-muted shadow-soft aspect-video">
      {failed ? useOwnerBanner ? <img src={poster} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-muted" aria-hidden="true" /> : (
        <video className="h-full w-full object-cover" poster={poster} autoPlay muted loop playsInline preload="metadata" onError={() => setFailed(true)} aria-hidden="true">
          <source src="/media/auth/auth-intro.mp4" type="video/mp4" onError={() => setFailed(true)} />
        </video>
      )}
      {showcase !== "none" && (
        <div className={showcase === "full" ? "absolute inset-0 bg-background/80 backdrop-blur-sm pb-10" : "absolute end-3 top-3 rounded-xl bg-background/75 p-2 backdrop-blur-sm"}>
          <LanguageShowcase compact={showcase === "compact"} />
        </div>
      )}
      <p className="absolute inset-x-0 bottom-0 bg-background/85 px-4 py-3 text-sm text-foreground">{caption}</p>
    </div>
  );
}
