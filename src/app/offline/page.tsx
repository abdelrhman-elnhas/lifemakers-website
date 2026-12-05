import type { Metadata } from "next";
import OfflineContent from "@/components/client/OfflineContent";
import FooterBottomBar from "@/components/client/footer/FooterBottomBar";

export const metadata: Metadata = {
  title: "لا يوجد اتصال بالانترنت | جمعية صناع الحياة",
  description: "لا يوجد اتصال بالانترنت حاليًا. تحقق من اتصالك بالشبكة وأعد المحاولة.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OfflinePage() {
  return (
    <div className="flex flex-col min-h-dvh">
      <main className="flex-1 flex flex-col">
        <OfflineContent />
      </main>
      <FooterBottomBar varient="light" />
    </div>
  );
}
