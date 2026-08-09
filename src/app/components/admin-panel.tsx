"use client";

import { useState, type FormEvent } from "react";

type AdminPanelProps = {
  totalSeats: number;
  actionLoading?: boolean;
  onUpdateTotalSeats: (totalSeats: number) => Promise<void>;
};

export function AdminPanel({
  totalSeats,
  actionLoading = false,
  onUpdateTotalSeats,
}: AdminPanelProps) {
  const [seatInput, setSeatInput] = useState(totalSeats.toString());

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextTotalSeats = Number(seatInput);
    if (!Number.isFinite(nextTotalSeats)) {
      return;
    }

    await onUpdateTotalSeats(nextTotalSeats);
  }

  return (
    <section className="panel">
      <div className="panel__header">
        <h2>Admin: กำหนดจำนวนที่นั่ง</h2>
        <p>ตั้งค่า capacity รวมของงาน (ต้องไม่น้อยกว่าผู้ลงทะเบียนปัจจุบัน)</p>
      </div>

      <form className="admin-form" onSubmit={handleSubmit}>
        <label className="field field--inline">
          <span>จำนวนที่นั่งทั้งหมด</span>
          <input
            type="number"
            min={1}
            value={seatInput}
            onChange={(event) => setSeatInput(event.target.value)}
            required
          />
        </label>

        <button
          className="btn btn--primary"
          type="submit"
          disabled={actionLoading}
        >
          บันทึกจำนวนที่นั่ง
        </button>
      </form>
    </section>
  );
}
