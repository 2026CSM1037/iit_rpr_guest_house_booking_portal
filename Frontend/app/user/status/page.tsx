"use client";

import { PortalText } from "../PortalText";
import { FormEvent, useEffect, useState } from "react";
import { useRequireUser } from "@/lib/auth/UserAuth";
import { bookingApi } from "@/lib/api/client";
import { ApiError, type Booking } from "@/lib/api/types";

const CANCELLABLE = new Set<Booking["status"]>(["Pending Approval", "On Hold", "Approved", "Booked"]);

export default function StatusPage() {
  const { status } = useRequireUser("/user/status");
  const [id, setId] = useState("");
  const [mine, setMine] = useState<Booking[]>([]);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [message, setMessage] = useState("");
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [searching, setSearching] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    if (status !== "authed") return;
    bookingApi.mine()
      .then((list) => { setMine(list); if (list.length) setBooking(list[0]); })
      .catch(() => setMessage("Unable to load your bookings right now."))
      .finally(() => setLoadingBookings(false));
  }, [status]);

  const canCancel = booking && !booking.checkIn && CANCELLABLE.has(booking.status);

  async function checkStatus(event: FormEvent) {
    event.preventDefault();
    if (loadingBookings || searching || cancelling) return;
    setSearching(true);
    setMessage("");
    setCancelError("");
    try {
      const found = await bookingApi.get(id.trim());
      setBooking(found);
      setMine((current) => current.map((item) => item.bookingId === found.bookingId ? found : item));
    } catch {
      setBooking(null);
      setMessage("No booking with this ID was found for your account.");
    } finally {
      setSearching(false);
    }
  }

  async function cancelBooking() {
    if (!booking || !canCancel || searching || cancelling) return;
    const bookingId = booking.bookingId;
    if (!window.confirm(`Cancel booking ${bookingId}? This cannot be undone.`)) return;
    setCancelling(true);
    setCancelError("");

    function updateBooking(updated: Booking) {
      setBooking((current) => current?.bookingId === bookingId ? updated : current);
      setMine((current) => current.map((item) => item.bookingId === bookingId ? updated : item));
    }

    try {
      const result = await bookingApi.cancel(bookingId);
      updateBooking({ ...booking, status: result.status, allocatedRooms: [] });
      const refreshed = await bookingApi.get(bookingId).catch(() => null);
      if (refreshed) updateBooking(refreshed);
    } catch (error) {
      if (error instanceof ApiError && error.code === "INVALID_STATE") {
        const refreshed = await bookingApi.get(bookingId).catch(() => null);
        if (refreshed) updateBooking(refreshed);
        if (refreshed?.status !== "Cancelled") setCancelError("This booking can no longer be cancelled.");
      } else {
        setCancelError("Unable to cancel the booking. Check its current status before trying again.");
      }
    } finally {
      setCancelling(false);
    }
  }

  if (status !== "authed") return <div className="page-shell"><p>Loading…</p></div>;

  const trail = booking?.trail ?? [];
  const when = (action: string) => trail.find((t) => t.action === action)?.at;
  const approved = !!when("approve") || (booking ? ["Approved", "Booked"].includes(booking.status) : false);
  const steps = booking ? [
    { label: "Request Submitted", at: booking.submittedAt, done: true },
    { label: "Under Review", at: when("forward"), done: !!when("forward") || approved },
    { label: "Approved", at: when("approve"), done: approved },
    { label: "Rooms Allotted (Booked)", at: when("allocate"), done: booking.status === "Booked" || (booking.status === "Cancelled" && !!when("allocate")) },
    { label: "Check-in", at: booking.checkIn?.at, done: !!booking.checkIn },
    { label: "Check-out", at: booking.checkOut?.at, done: !!booking.checkOut },
  ] : [];
  const cancelled = booking?.status === "Cancelled";
  const timeline = cancelled
    ? [...steps.filter((step) => step.done), { label: "Cancelled", at: booking.cancelledAt || when("cancel"), done: true }]
    : steps.length ? steps : TIMELINE_PLACEHOLDER;

  return (
    <div className="page-shell status-page">
      <section className="status-search panel">
        <h1><PortalText id="status.title" /></h1>
        <form onSubmit={checkStatus}>
          <label className="field">
            <span>Booking / Request ID *</span>
            <input value={id} onChange={(e) => setId(e.target.value)} placeholder="Enter booking ID (e.g. GH2026123456)" required />
          </label>
          <button className="primary-button" type="submit" disabled={loadingBookings || searching || cancelling}>⌕ &nbsp; Check Status</button>
          {message && <p className="inline-error">{message}</p>}
        </form>

        {mine.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <strong>Your requests</strong>
            {mine.map((b) => (
              <button key={b.bookingId} type="button" className="secondary-button" style={{ display: "block", width: "100%", marginTop: 8 }}
                disabled={searching || cancelling}
                onClick={() => { setBooking(b); setId(b.bookingId); setMessage(""); setCancelError(""); }}>
                {b.bookingId} · {b.status}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="status-result panel">
        <div className="status-title">
          <h2><PortalText id="status.resultHeading" /></h2>
          <span className={cancelled ? "approved-pill cancelled-pill" : "approved-pill"} role="status">{booking?.status ?? "—"}</span>
        </div>

        <div className="status-table">
          <SummaryRow label="Booking ID" value={booking?.bookingId || "—"} />
          <SummaryRow label="Check-in Date" value={formatDate(booking?.arrival)} />
          <SummaryRow label="Check-out Date" value={formatDate(booking?.departure)} />
          <SummaryRow label="Room Category" value={booking?.category || "—"} />
          <SummaryRow label="Number of Rooms" value={booking?.rooms || "—"} />
          <SummaryRow label="Purpose of Visit" value={booking?.purpose || "—"} />
        </div>

        {booking?.remarks && (
          <>
            <h3><PortalText id="status.remarksHeading" /></h3>
            <p style={{ whiteSpace: "pre-wrap" }}>{booking.remarks}</p>
          </>
        )}

        <h3><PortalText id="status.timelineHeading" /></h3>
        <ol className="timeline">
          {timeline.map((s) => (
            <li key={s.label} className={s.done ? "done" : ""}>
              <span className="timeline-dot">{s.done ? "✓" : ""}</span>
              <strong>{s.label}</strong>
              {s.done && s.at && <time>{formatDate(s.at)}</time>}
            </li>
          ))}
        </ol>
        {(canCancel || cancelError) && (
          <div className="status-cancel">
            {canCancel && (
              <button type="button" className="btn ghost danger" onClick={cancelBooking} disabled={searching || cancelling}>
                {cancelling ? "Cancelling…" : "Cancel booking"}
              </button>
            )}
            {cancelError && <p className="inline-error" role="alert">{cancelError}</p>}
          </div>
        )}
      </section>
    </div>
  );
}

const TIMELINE_PLACEHOLDER = ["Request Submitted", "Under Review", "Approved", "Rooms Allotted (Booked)", "Check-in", "Check-out"]
  .map((label) => ({ label, at: undefined as string | undefined, done: false }));

function SummaryRow({ label, value }: { label: string; value: string }) {
  return <div className="summary-row"><span>{label}</span><strong>{value}</strong></div>;
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
