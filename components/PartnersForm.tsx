"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { trackLead } from "@/lib/analytics";
import { PARTNER_CLINIC_TYPES } from "@/lib/partners";

type Status = "idle" | "submitting" | "success" | "error";

export default function PartnersForm() {
  const pathname = usePathname();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    clinicName: "",
    clinicType: "",
    role: "",
    email: "",
    phone: "",
    cityState: "",
    note: "",
    website: "",
  });

  function setField(name: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setErrors({});
    setMessage("");
    try {
      const res = await fetch("/api/partners", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          clinicName: form.clinicName,
          clinicType: form.clinicType,
          role: form.role,
          email: form.email,
          phone: form.phone,
          cityState: form.cityState,
          message: form.note,
          website: form.website,
          sourcePage: pathname || "/partners",
        }),
      });
      const data = (await res.json()) as { ok?: boolean; errors?: Record<string, string> };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrors(data.errors || {});
        setMessage(data.errors?.form || "Please check the form and try again.");
        return;
      }
      trackLead("partner");
      setStatus("success");
      setMessage("Thank you. We will be in touch.");
    } catch {
      setStatus("error");
      setMessage("We couldn’t send that just then. Please try again, or call (917) 905-9661.");
    }
  }

  if (status === "success") {
    return (
      <p className="partners-form-success" role="status">
        {message}
      </p>
    );
  }

  return (
    <form className="partners-form" onSubmit={onSubmit} noValidate>
      <div className="partners-form-row">
        <label>
          <span>First name</span>
          <input
            type="text"
            name="firstName"
            autoComplete="given-name"
            value={form.firstName}
            onChange={(e) => setField("firstName", e.target.value)}
            required
          />
          {errors.firstName ? <em>{errors.firstName}</em> : null}
        </label>
        <label>
          <span>Last name</span>
          <input
            type="text"
            name="lastName"
            autoComplete="family-name"
            value={form.lastName}
            onChange={(e) => setField("lastName", e.target.value)}
            required
          />
          {errors.lastName ? <em>{errors.lastName}</em> : null}
        </label>
      </div>
      <label>
        <span>Clinic name</span>
        <input
          type="text"
          name="clinicName"
          autoComplete="organization"
          value={form.clinicName}
          onChange={(e) => setField("clinicName", e.target.value)}
          required
        />
        {errors.clinicName ? <em>{errors.clinicName}</em> : null}
      </label>
      <div className="partners-form-row">
        <label>
          <span>Clinic type</span>
          <select
            name="clinicType"
            value={form.clinicType}
            onChange={(e) => setField("clinicType", e.target.value)}
            required
          >
            <option value="">Select one</option>
            {PARTNER_CLINIC_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.clinicType ? <em>{errors.clinicType}</em> : null}
        </label>
        <label>
          <span>Role</span>
          <input
            type="text"
            name="role"
            autoComplete="organization-title"
            value={form.role}
            onChange={(e) => setField("role", e.target.value)}
          />
          {errors.role ? <em>{errors.role}</em> : null}
        </label>
      </div>
      <div className="partners-form-row">
        <label>
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setField("email", e.target.value)}
            required
          />
          {errors.email ? <em>{errors.email}</em> : null}
        </label>
        <label>
          <span>Phone</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => setField("phone", e.target.value)}
          />
          {errors.phone ? <em>{errors.phone}</em> : null}
        </label>
      </div>
      <label>
        <span>City and state</span>
        <input
          type="text"
          name="cityState"
          autoComplete="address-level2"
          value={form.cityState}
          onChange={(e) => setField("cityState", e.target.value)}
        />
        {errors.cityState ? <em>{errors.cityState}</em> : null}
      </label>
      <label>
        <span>Short message</span>
        <textarea
          name="message"
          rows={4}
          value={form.note}
          onChange={(e) => setField("note", e.target.value)}
        />
        {errors.message ? <em>{errors.message}</em> : null}
      </label>
      <div className="book-hp" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(e) => setField("website", e.target.value)}
          />
        </label>
      </div>
      {status === "error" && message ? (
        <p className="partners-form-error" role="alert">
          {message}
        </p>
      ) : null}
      <p className="partners-form-privacy">
        By sending this you agree to our <a href="/privacy-policy">privacy policy</a>. We use your details only to reply
        to your note, and we never sell them. Please don’t include patient information.
      </p>
      <button className="partners-submit" type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending…" : "Send a note"}
      </button>
    </form>
  );
}
