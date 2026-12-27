import { MessageCircle } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useStore } from "@/lib/store";

export const WHATSAPP_URL = "https://wa.me/201050882183";

/** Owner-approved about copy; shown verbatim in Arabic in both UI languages. */
const ABOUT = [
  "تم إنشاء هذا القاموس بغرض تعليمي لكل ما يتعلق بالبرمجة وما بعدها من مهام ومهارات عامة.",
  "القاموس أنشأه Omar Elhady لمن يعاني من عدم فهم البرمجة أو المصطلحات أو يريد شرحًا متقنًا تفصيليًا غير ممل وبطرق حديثة ومساعد ذكي للرد في أي وقت.",
  "قريبًا سيكون هناك تحديثات أكثر وخطط أكثر كثافة ومراجعة إذا تطلب الأمر وزاد العدد ❤️",
];

export function ProfileDrawer() {
  const { t, lang } = useStore();
  return (
    <Sheet>
      <SheetTrigger aria-label={t("openProfile")}
        className="inline-flex size-9 shrink-0 overflow-hidden rounded-full border hover:ring-2 hover:ring-ring focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <img src="/assets/brand/omar-mark-r.jpg" alt="" width={36} height={36} className="size-full object-cover" />
      </SheetTrigger>
      <SheetContent side={lang === "ar" ? "left" : "right"} className="w-[88%] overflow-y-auto p-0 sm:max-w-md">
        <div className="pl-5 pr-12 pt-5"><SheetTitle className="font-display text-lg">{t("about")}</SheetTitle></div>
        <div className="mt-4 px-5">
          <img src="/assets/brand/profile-banner.jpg" alt="Omar Elhady — Dev Code banner" width={1280} height={720} className="aspect-video w-full rounded-2xl border object-cover shadow-soft" />
          <div className="flex items-end gap-3 ps-4">
            <img src="/assets/brand/omar-mark-r.jpg" alt="Omar Elhady logo" width={64} height={64} className="-mt-8 size-16 shrink-0 rounded-full border-4 border-background object-cover" />
            <div className="min-w-0 pb-1 leading-tight">
              <div className="font-display text-lg font-semibold" dir="ltr">Omar Elhady</div>
              <div className="text-xs text-muted-foreground">{t("creator")}</div>
            </div>
          </div>
        </div>
        <SheetDescription asChild>
          <div dir="rtl" lang="ar" className="mt-5 space-y-3 px-5 text-start text-[15px] leading-relaxed text-foreground">
            {ABOUT.map((para) => <p key={para.slice(0, 20)}>{para}</p>)}
          </div>
        </SheetDescription>
        <div className="px-5 py-6">
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-soft hover:opacity-90">
            <MessageCircle aria-hidden="true" className="size-4 motion-safe:animate-float" />{t("whatsapp")}
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
