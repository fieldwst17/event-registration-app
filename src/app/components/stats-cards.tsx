import type { RegistrationStats } from "@/app/types/registration";

type StatsCardsProps = {
  stats: RegistrationStats;
};

export function StatsCards({ stats }: StatsCardsProps) {
  const items = [
    {
      title: "จำนวนที่นั่งทั้งหมด",
      value: stats.totalSeats,
      tone: "sunrise",
    },
    {
      title: "ผู้ลงทะเบียนทั้งหมด",
      value: stats.totalRegistered,
      tone: "ocean",
    },
    {
      title: "ที่นั่งคงเหลือ",
      value: stats.remainingSeats,
      tone: "mint",
    },
  ] as const;

  return (
    <section
      className="stats-grid"
      aria-label="ภาพรวมจำนวนที่นั่งและผู้ลงทะเบียน"
    >
      {items.map((item) => (
        <article
          key={item.title}
          className={`stat-card stat-card--${item.tone}`}
        >
          <p className="stat-card__title">{item.title}</p>
          <p className="stat-card__value">
            {item.value.toLocaleString("th-TH")}
          </p>
        </article>
      ))}
    </section>
  );
}
