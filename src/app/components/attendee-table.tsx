"use client";

import { useMemo, useState } from "react";

import { formatDateTimeTH } from "@/app/lib/date-time";
import type { RegistrationItem } from "@/app/types/registration";

type SortKey = "firstName" | "lastName" | "phone" | "seatNo" | "createdAt";

type AttendeeTableProps = {
  title: string;
  subtitle: string;
  rows: RegistrationItem[];
  emptyMessage?: string;
  editableSeat?: boolean;
  loading?: boolean;
  actionLoading?: boolean;
  onSaveSeat?: (id: string, seatNo: string) => Promise<void>;
  onAutoAssign?: (id: string) => string;
};

const SORT_LABELS: Record<SortKey, string> = {
  firstName: "ชื่อ",
  lastName: "นามสกุล",
  phone: "เบอร์โทร",
  seatNo: "ที่นั่ง",
  createdAt: "เวลาลงทะเบียน",
};

export function AttendeeTable({
  title,
  subtitle,
  rows,
  emptyMessage = "ยังไม่มีข้อมูลผู้ลงทะเบียน",
  editableSeat = false,
  loading = false,
  actionLoading = false,
  onSaveSeat,
  onAutoAssign,
}: AttendeeTableProps) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [seatDrafts, setSeatDrafts] = useState<Record<string, string>>({});

  const filteredRows = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const searched = keyword
      ? rows.filter((row) => {
          return (
            row.firstName.toLowerCase().includes(keyword) ||
            row.lastName.toLowerCase().includes(keyword) ||
            row.phone.toLowerCase().includes(keyword) ||
            (row.seatNo ?? "").toLowerCase().includes(keyword)
          );
        })
      : rows;

    const sorted = [...searched].sort((a, b) => {
      if (sortKey === "createdAt") {
        const left = new Date(a.createdAt).getTime();
        const right = new Date(b.createdAt).getTime();
        return sortDirection === "asc" ? left - right : right - left;
      }

      const left = (a[sortKey] ?? "").toString().toLowerCase();
      const right = (b[sortKey] ?? "").toString().toLowerCase();
      const compared = left.localeCompare(right, "th");
      return sortDirection === "asc" ? compared : -compared;
    });

    return sorted;
  }, [rows, search, sortKey, sortDirection]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(key);
    setSortDirection("asc");
  }

  async function handleSaveSeat(id: string) {
    if (!onSaveSeat) {
      return;
    }

    const value = seatDrafts[id] ?? "";
    await onSaveSeat(id, value);
  }

  return (
    <section className="panel">
      <div className="panel__header panel__header--row">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        <label className="field field--search">
          <span>Search</span>
          <input
            placeholder="ค้นหาจากชื่อ เบอร์ หรือที่นั่ง"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>

      <div className="sort-row" role="group" aria-label="การเรียงข้อมูล">
        <span>Sort by:</span>
        {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
          <button
            key={key}
            type="button"
            className={sortKey === key ? "chip chip--active" : "chip"}
            onClick={() => toggleSort(key)}
          >
            {SORT_LABELS[key]}
            {sortKey === key ? (sortDirection === "asc" ? " ↑" : " ↓") : ""}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ชื่อ</th>
              <th>นามสกุล</th>
              <th>เบอร์โทร</th>
              <th>ที่นั่ง</th>
              <th>ลงทะเบียนเมื่อ</th>
            </tr>
          </thead>
          <tbody>
            {!loading && filteredRows.length === 0 ? (
              <tr>
                <td className="empty" colSpan={5}>
                  {emptyMessage}
                </td>
              </tr>
            ) : null}

            {filteredRows.map((row) => (
              <tr key={row.id}>
                <td>{row.firstName}</td>
                <td>{row.lastName}</td>
                <td>{row.phone}</td>
                <td>
                  {!editableSeat ? (
                    row.seatNo || "-"
                  ) : (
                    <div className="seat-editor">
                      <input
                        value={seatDrafts[row.id] ?? row.seatNo ?? ""}
                        onChange={(event) =>
                          setSeatDrafts((prev) => ({
                            ...prev,
                            [row.id]: event.target.value,
                          }))
                        }
                        placeholder="เช่น A-01"
                      />
                      <button
                        type="button"
                        className="btn btn--soft"
                        disabled={actionLoading}
                        onClick={() => void handleSaveSeat(row.id)}
                      >
                        บันทึก
                      </button>
                      {onAutoAssign ? (
                        <button
                          type="button"
                          className="btn btn--soft"
                          disabled={actionLoading}
                          onClick={() => {
                            const nextSeat = onAutoAssign(row.id);
                            setSeatDrafts((prev) => ({
                              ...prev,
                              [row.id]: nextSeat,
                            }));
                          }}
                        >
                          Auto
                        </button>
                      ) : null}
                    </div>
                  )}
                </td>
                <td>{formatDateTimeTH(row.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
