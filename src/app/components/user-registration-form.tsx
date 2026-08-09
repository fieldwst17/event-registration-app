"use client";

import { useState, type FormEvent } from "react";

type UserRegistrationFormProps = {
  disabled?: boolean;
  onSubmit: (payload: {
    firstName: string;
    lastName: string;
    phone: string;
  }) => Promise<void>;
};

const INITIAL_FORM = {
  firstName: "",
  lastName: "",
  phone: "",
};

export function UserRegistrationForm({
  disabled = false,
  onSubmit,
}: UserRegistrationFormProps) {
  const [form, setForm] = useState(INITIAL_FORM);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await onSubmit({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
      });

      setForm(INITIAL_FORM);
    } catch {
      // Error message is managed by RegistrationProvider state.
    }
  }

  return (
    <section className="panel">
      <div className="panel__header">
        <h2>ลงทะเบียนเข้างาน</h2>
        <p>กรอกข้อมูลให้ครบเพื่อยืนยันสิทธิ์เข้าร่วมงาน</p>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>ชื่อ</span>
          <input
            value={form.firstName}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, firstName: event.target.value }))
            }
            required
            disabled={disabled}
            placeholder="เช่น สมชาย"
          />
        </label>

        <label className="field">
          <span>นามสกุล</span>
          <input
            value={form.lastName}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, lastName: event.target.value }))
            }
            required
            disabled={disabled}
            placeholder="เช่น ใจดี"
          />
        </label>

        <label className="field field--full">
          <span>เบอร์โทรศัพท์</span>
          <input
            value={form.phone}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, phone: event.target.value }))
            }
            required
            disabled={disabled}
            placeholder="เช่น 0812345678"
          />
        </label>

        <button
          className="btn btn--primary field--full"
          type="submit"
          disabled={disabled}
        >
          ยืนยันการลงทะเบียน
        </button>
      </form>
    </section>
  );
}
