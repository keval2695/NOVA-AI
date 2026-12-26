import React from "react";

export function LatticeLoader({ label = "Working..." }) {
  return (
    <div className="nova-loader-row">
      <div className="nova-lattice-loader" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <span>{label}</span>
    </div>
  );
}

export function CallChip({ label, status = "done" }) {
  return (
    <div className="nova-call-chip">
      {status === "running" && <div className="nova-call-chip-fill" />}
      {status === "running" ? (
        <span className="nova-spin-ring" aria-hidden="true" />
      ) : status === "error" ? (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--danger)"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      ) : (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--success)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m20 6-11 11-5-5" />
        </svg>
      )}
      <span style={{ position: "relative", zIndex: 1 }}>
        {label}
        {status === "done" ? " · Done" : status === "error" ? " · Issue" : ""}
      </span>
    </div>
  );
}

export function OrderCard({ order }) {
  if (!order) return null;
  const status = String(order.status || "").toLowerCase();
  const filledSteps = status.includes("deliver")
    ? 4
    : status.includes("ship")
    ? 3
    : status.includes("process")
    ? 2
    : 1;
  const badgeClass = status.includes("deliver")
    ? "nova-status-ok"
    : status.includes("ship")
    ? "nova-status-info"
    : "nova-status-warn";

  return (
    <div className="nova-rich-card">
      <div className="nova-rich-top">
        <div>
          <div className="nova-rich-eyebrow">ORDER #{order.orderId}</div>
          <div className="nova-rich-title">{order.product}</div>
        </div>
        <span className={`nova-status-badge ${badgeClass}`}>{order.status}</span>
      </div>

      <div className="nova-progress-track" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`nova-progress-seg ${step <= filledSteps ? "filled" : ""}`}
          />
        ))}
      </div>

      <div className="nova-progress-labels">
        <span>Confirmed</span>
        <span>Processing</span>
        <span>Shipped</span>
        <span>{order.delivery || "Delivered"}</span>
      </div>

      {(order.returnStatus && order.returnStatus !== "Not Requested") && (
        <div className="nova-rich-meta">
          <span>Return: {order.returnStatus}</span>
          <span className="nova-status-badge nova-status-ok">
            Refund: {order.refundStatus}
          </span>
        </div>
      )}
    </div>
  );
}

export function PaymentCard({ payment }) {
  if (!payment) return null;
  const isOk = String(payment.status || "").toLowerCase() === "successful";
  return (
    <div className="nova-rich-card">
      <div className="nova-rich-top">
        <div>
          <div className="nova-rich-eyebrow">PAYMENT #{payment.paymentId}</div>
          <div className="nova-rich-title">
            {payment.method} · {payment.orderId}
          </div>
        </div>
        <span
          className={`nova-status-badge ${
            isOk ? "nova-status-ok" : "nova-status-danger"
          }`}
        >
          {payment.status}
        </span>
      </div>
      <div className="nova-rich-meta">
        <span>Refund: {payment.refundStatus}</span>
        <span className="nova-rich-amount">₹{Number(payment.amount || 0).toLocaleString("en-IN")}</span>
      </div>
    </div>
  );
}
