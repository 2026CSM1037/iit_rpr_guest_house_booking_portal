 "use client";

import { PortalText } from "../PortalText";
import Link from "next/link";

export default function ErrorPage() {
  return (
    <div className="page-shell centered-page error-page">
      <div className="error-icon">!</div>
      <h1><PortalText id="error.title" /></h1>
      <p className="center-copy"><PortalText id="error.intro" /></p>

      <section className="error-box">
        <h2><PortalText id="error.detailsHeading" /></h2>
        <p>• Invalid email address or missing mandatory fields.</p>
      </section>

      <div className="two-actions">
        <Link href="/user/book" className="primary-button"><PortalText id="error.retry" /></Link>
        <Link href="/user" className="secondary-button"><PortalText id="nav.backHome" /></Link>
      </div>
    </div>
  );
}