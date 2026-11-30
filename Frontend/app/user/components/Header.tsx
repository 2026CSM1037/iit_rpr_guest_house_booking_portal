"use client";

import Link from "next/link";
import { PortalText } from "../PortalText";
import { useRouter } from "next/navigation";
import { useUserAuth } from "@/lib/auth/UserAuth";

export default function UserHeader() {
  const { status, account, logout } = useUserAuth();
  const router = useRouter();
  async function signOut() { await logout(); router.replace("/user"); }
  return (
    <header className="site-header">
      <Link href="/user" className="brand">
        <div className="brand-mark">IIT</div>
        <div><div className="brand-hi">भारतीय प्रौद्योगिकी संस्थान रोपड़</div><div className="brand-en">Indian Institute of Technology Ropar</div></div>
      </Link>
      <nav className="nav">
        <Link href="/user"><PortalText id="nav.home" /></Link><Link href="/user/book"><PortalText id="nav.book" /></Link><Link href="/user/status"><PortalText id="nav.status" /></Link>
        {status === "authed"
          ? <button type="button" className="user-auth-button" onClick={signOut} title={account?.email}><PortalText id="nav.signOut" /></button>
          : status === "anon" ? <Link className="user-auth-link" href="/user/login"><PortalText id="nav.signIn" /></Link> : null}
      </nav>
    </header>
  );
}
