"use client";

import { useState } from "react";

import { useRegistrationContext } from "@/app/context/registration-context";
import { AttendeeTable } from "@/app/components/attendee-table";
import { StatsCards } from "@/app/components/stats-cards";
import { UserRegistrationForm } from "@/app/components/user-registration-form";

export function EventRegistrationDashboard() {
  const {
    registrations,
    stats,
    loading,
    actionLoading,
    errorMessage,
    clearError,
    refresh,
    registerUser,
  } = useRegistrationContext();

  const [refreshing, setRefreshing] = useState(false);

  async function handleFetchLatest() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  return (
    <main className="dashboard">
      <header className="hero">
        <p className="hero__tag">Public Registration</p>
        <h1>ระบบลงทะเบียนเข้างาน</h1>
        <p>หน้าผู้ใช้งานสำหรับลงทะเบียนและตรวจสอบรายชื่อ</p>
      </header>

      <div className="public-topbar">
        <span className="public-badge">User View</span>
        <button
          type="button"
          className="btn btn--soft"
          disabled={refreshing || loading}
          onClick={() => void handleFetchLatest()}
        >
          {refreshing || loading ? "กำลังดึงข้อมูล..." : "รีเฟรซข้อมูลล่าสุด"}
        </button>
      </div>

      <StatsCards stats={stats} />

      {errorMessage ? (
        <div className="alert" role="alert">
          <p>{errorMessage}</p>
          <button type="button" onClick={clearError}>
            ปิด
          </button>
        </div>
      ) : null}

      <section className="stack">
        <UserRegistrationForm
          disabled={actionLoading || stats.remainingSeats <= 0}
          onSubmit={registerUser}
        />

        <AttendeeTable
          title="รายชื่อผู้ลงทะเบียน"
          subtitle="ผู้ใช้งานสามารถค้นหาและเรียงลำดับข้อมูลได้"
          rows={registrations}
          loading={loading}
        />
      </section>
    </main>
  );
}
