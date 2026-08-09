"use client";

import { useMemo, useState } from "react";

import { useRegistrationContext } from "@/app/context/registration-context";
import { AdminPanel } from "@/app/components/admin-panel";
import { AttendeeTable } from "@/app/components/attendee-table";
import { StatsCards } from "@/app/components/stats-cards";
import {
  formatDateTimeTH,
  formatWeekdayTH,
  toBangkokDayKey,
} from "@/app/lib/date-time";

type QuickFilter = "all" | "unassigned" | "assigned" | "today";

const FILTER_LABELS: Record<QuickFilter, string> = {
  all: "ทั้งหมด",
  unassigned: "ยังไม่กำหนดที่นั่ง",
  assigned: "กำหนดที่นั่งแล้ว",
  today: "ลงทะเบียนวันนี้",
};

type AdminBackofficeDashboardProps = {
  referenceDateIso: string;
};

export function AdminBackofficeDashboard({
  referenceDateIso,
}: AdminBackofficeDashboardProps) {
  const {
    registrations,
    stats,
    loading,
    actionLoading,
    errorMessage,
    clearError,
    refresh,
    updateSeat,
    updateTotalSeats,
  } = useRegistrationContext();

  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [refreshing, setRefreshing] = useState(false);

  const referenceDate = useMemo(
    () => new Date(referenceDateIso),
    [referenceDateIso],
  );

  const hasActiveQuickFilter = quickFilter !== "all";

  const filteredRows = useMemo(() => {
    const todayKey = toBangkokDayKey(referenceDate);

    switch (quickFilter) {
      case "unassigned":
        return registrations.filter((item) => !item.seatNo);
      case "assigned":
        return registrations.filter((item) => Boolean(item.seatNo));
      case "today":
        return registrations.filter(
          (item) => toBangkokDayKey(item.createdAt) === todayKey,
        );
      default:
        return registrations;
    }
  }, [quickFilter, referenceDate, registrations]);

  const recentRegistrations = useMemo(() => {
    return [...registrations]
      .sort((left, right) => {
        return (
          new Date(right.createdAt).getTime() -
          new Date(left.createdAt).getTime()
        );
      })
      .slice(0, 5);
  }, [registrations]);

  const trendBars = useMemo(() => {
    const bins = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(referenceDate);
      day.setDate(day.getDate() - (6 - index));

      return {
        key: toBangkokDayKey(day),
        label: formatWeekdayTH(day),
        count: 0,
      };
    });

    for (const item of registrations) {
      const key = toBangkokDayKey(item.createdAt);
      const matched = bins.find((bin) => bin.key === key);
      if (matched) {
        matched.count += 1;
      }
    }

    const max = Math.max(...bins.map((item) => item.count), 1);

    return bins.map((item) => ({
      ...item,
      ratio: item.count / max,
    }));
  }, [referenceDate, registrations]);

  function getNextSeatNumber(forUserId: string) {
    const takenSeats = new Set(
      registrations
        .filter((item) => item.id !== forUserId && item.seatNo)
        .map((item) => item.seatNo),
    );

    const currentUserSeat = registrations.find(
      (item) => item.id === forUserId,
    )?.seatNo;

    // If user already has a seat and it's unique, keep it
    if (currentUserSeat && !takenSeats.has(currentUserSeat)) {
      return currentUserSeat;
    }

    // Find first available seat: A-01, A-02, ...
    for (let i = 1; i <= stats.totalSeats; i++) {
      const candidate = `A-${String(i).padStart(2, "0")}`;
      if (!takenSeats.has(candidate)) {
        return candidate;
      }
    }

    return "";
  }

  async function handleFetchLatest() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  return (
    <main className="dashboard">
      <header className="hero hero--admin">
        <p className="hero__tag">Admin Back Office</p>
        <h1>ควบคุมการลงทะเบียน</h1>
        <p>ดูภาพรวม จัดการที่นั่ง และติดตามการลงทะเบียนแบบเรียลไทม์</p>
      </header>

      <div className="admin-topbar">
        <span className="admin-badge">หน้าสำหรับแอดมิน</span>
        <div className="admin-actions">
          <button
            type="button"
            className="btn btn--soft"
            disabled={refreshing || loading}
            onClick={() => void handleFetchLatest()}
          >
            {refreshing || loading ? "กำลังดึงข้อมูล..." : "รีเฟรซข้อมูลล่าสุด"}
          </button>
        </div>
      </div>

      <StatsCards stats={stats} />

      <section className="insight-grid">
        <article className="panel">
          <div className="panel__header">
            <h2>Quick Filters</h2>
            <p>เลือกกลุ่มข้อมูลที่ต้องดูทันที</p>
          </div>
          <div className="chip-row">
            {(Object.keys(FILTER_LABELS) as QuickFilter[]).map((key) => (
              <button
                key={key}
                type="button"
                className={quickFilter === key ? "chip chip--active" : "chip"}
                onClick={() => setQuickFilter(key)}
              >
                {FILTER_LABELS[key]}
              </button>
            ))}
            {hasActiveQuickFilter ? (
              <button
                type="button"
                className="chip"
                onClick={() => setQuickFilter("all")}
              >
                รีเซ็ตตัวกรอง
              </button>
            ) : null}
          </div>
          <p className="muted">
            ผลลัพธ์หลังกรอง: {filteredRows.length.toLocaleString("th-TH")}{" "}
            รายการ
          </p>

          {hasActiveQuickFilter && filteredRows.length > 0 ? (
            <ul className="quick-filter-matches">
              {filteredRows.map((item) => (
                <li key={item.id}>
                  <strong>
                    {item.firstName} {item.lastName}
                  </strong>
                  {item.seatNo ? (
                    <span className="tag-seat">{item.seatNo}</span>
                  ) : (
                    <span className="tag-todo">ยังไม่มีที่นั่ง</span>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
        </article>

        <article className="panel">
          <div className="panel__header">
            <h2>Recent Registrations</h2>
            <p>
              แสดงล่าสุด {recentRegistrations.length.toLocaleString("th-TH")}{" "}
              จากสูงสุด 5 รายการ
            </p>
          </div>
          <ul className="recent-list">
            {recentRegistrations.map((item) => (
              <li key={item.id}>
                <strong>
                  {item.firstName} {item.lastName}
                </strong>
                <span>{item.phone}</span>
                <span>{formatDateTimeTH(item.createdAt)}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <div className="panel__header">
            <h2>Occupancy Trend</h2>
            <p>จำนวนผู้ลงทะเบียนย้อนหลัง 7 วัน</p>
          </div>
          <div className="trend-bars" aria-label="Registration trend in 7 days">
            {trendBars.map((item) => (
              <div key={item.key} className="trend-bars__item">
                <div className="trend-bars__value">{item.count}</div>
                <div className="trend-bars__track">
                  <div
                    className="trend-bars__fill"
                    style={{
                      height: `${Math.max(item.ratio * 100, item.count > 0 ? 12 : 0)}%`,
                    }}
                  />
                </div>
                <div className="trend-bars__label">{item.label}</div>
              </div>
            ))}
          </div>
        </article>
      </section>

      {errorMessage ? (
        <div className="alert" role="alert">
          <p>{errorMessage}</p>
          <button type="button" onClick={clearError}>
            ปิด
          </button>
        </div>
      ) : null}

      <section className="stack">
        <AdminPanel
          key={stats.totalSeats}
          totalSeats={stats.totalSeats}
          actionLoading={actionLoading}
          onUpdateTotalSeats={updateTotalSeats}
        />

        <AttendeeTable
          title="ข้อมูลผู้ลงทะเบียนทั้งหมด"
          subtitle="ผู้ดูแลสามารถค้นหา เรียงลำดับ และกำหนดหมายเลขที่นั่ง"
          rows={filteredRows}
          loading={loading}
          emptyMessage={
            hasActiveQuickFilter
              ? "ไม่พบข้อมูลในเงื่อนไขที่กรองอยู่ ลองเปลี่ยน Quick Filter เป็น 'ทั้งหมด'"
              : "ยังไม่มีข้อมูลผู้ลงทะเบียน"
          }
          editableSeat
          actionLoading={actionLoading}
          onSaveSeat={updateSeat}
          onAutoAssign={getNextSeatNumber}
        />
      </section>
    </main>
  );
}
