import { getActiveAnnouncements } from "@/lib/queries/public";
import { AnnouncementBanners } from "@/components/announcements/AnnouncementBanners";
import { AnnouncementModalGate } from "@/components/announcements/AnnouncementModal";

export default async function PublicAnnouncements() {
  const all = await getActiveAnnouncements();
  const banners = all.filter((a) => a.kind === "banner");
  const modals = all.filter((a) => a.kind === "modal");

  return (
    <>
      <AnnouncementBanners banners={banners} />
      <AnnouncementModalGate modals={modals} />
    </>
  );
}