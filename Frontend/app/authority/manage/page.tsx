"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authorityApi } from "@/lib/api/client";
import { ApiError, type AuthorityInfo } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";

const INSTITUTE_EMAIL = /^[a-z0-9._%+-]+@iitrpr\.ac\.in$/;

export default function ManageAuthoritiesPage() {
  const { status, authority } = useAuth();
  const router = useRouter();
  const [input, setInput] = useState("");
  const [name, setName] = useState("");
  const [matches, setMatches] = useState<AuthorityInfo[] | null>(null);
  const [searchFailed, setSearchFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const query = input.trim().toLowerCase();
  const isFirst = status === "authed" && authority?.isFirst;
  const isFirstEmail = query === authority?.email;
  const canAdd = matches !== null && INSTITUTE_EMAIL.test(query) && !isFirstEmail
    && !matches.some((entry) => entry.email === query);

  useEffect(() => {
    if (status === "anon") router.replace("/authority/login");
    if (status === "authed" && !isFirst) router.replace("/authority/dashboard");
  }, [status, isFirst, router]);

  useEffect(() => {
    if (!isFirst || !query || isFirstEmail) return;
    let active = true;
    const timer = window.setTimeout(() => {
      authorityApi.searchAdmins(query)
        .then((results) => { if (active) setMatches(results); })
        .catch(() => { if (active) setSearchFailed(true); });
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [isFirst, isFirstEmail, query, revision]);

  function refreshSearch() {
    setMatches(null);
    setSearchFailed(false);
    setRevision((current) => current + 1);
  }

  async function changeAuthority(email: string, action: "add" | "remove") {
    if (!isFirst || busy || email === authority?.email) return;
    if (action === "remove" && !window.confirm(`Remove ${email} as an authority? Their open requests will return to you.`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (action === "add") {
        await authorityApi.addAdmin(email, name.trim());
        setName("");
        setNotice(`${email} was added as an authority.`);
      } else {
        const { reassigned } = await authorityApi.removeAdmin(email);
        setNotice(`${email} was removed. ${reassigned} open request(s) reassigned to you.`);
      }
      refreshSearch();
    } catch (err) {
      if (err instanceof ApiError && err.code === "ALREADY_EXISTS") {
        setError("This email is already an authority.");
        refreshSearch();
      } else {
        setError(`Could not ${action} this authority. Check the search results before trying again.`);
        refreshSearch();
      }
    } finally {
      setBusy(false);
    }
  }

  if (!isFirst) return <p className="center mute">Loading…</p>;

  return (
    <div>
      <section className="page-head">
        <div>
          <h1>Manage authorities</h1>
          <p className="mute">Search by email to find an authority. Enter a full @iitrpr.ac.in address to add someone. Removing an authority revokes their access and returns their open requests to you.</p>
        </div>
        <Link className="manage-authorities-link" href="/authority/dashboard">Back to dashboard</Link>
      </section>
      <section className="card" aria-label="Authority search">
        <div className="search">
          <label htmlFor="authority-query">Search by email</label>
          <input id="authority-query" type="search" value={input} disabled={busy}
            placeholder="name@iitrpr.ac.in" autoComplete="off"
            onChange={(event) => {
              const value = event.target.value;
              setInput(value);
              if (value.trim().toLowerCase() !== query) {
                setName("");
                setError("");
                setNotice("");
                refreshSearch();
              }
            }} />
        </div>
        {notice && <p className="alert ok" role="status">{notice}</p>}
        {error && <p className="alert err" role="alert">{error}</p>}
        {isFirstEmail && <p className="mute">This is the first admin account. It is fixed.</p>}
        {query && !isFirstEmail && (searchFailed ? (
          <div className="btn-row">
            <span role="alert">Could not search for authorities.</span>
            <button type="button" className="btn ghost" onClick={refreshSearch}>Retry</button>
          </div>
        ) : matches === null ? <p role="status" className="mute">Searching…</p> : (
          <>
            {matches.map((entry) => (
              <div className="manage-authority-row" key={entry.email}>
                <span>{entry.email}{entry.name && <small className="mute"> · {entry.name}</small>}</span>
                <button type="button" className="btn ghost danger" disabled={busy}
                  aria-label={`Remove ${entry.email}`} onClick={() => changeAuthority(entry.email, "remove")}>Remove</button>
              </div>
            ))}
            {canAdd ? (
              <form className="manage-authority-row" onSubmit={(event) => {
                event.preventDefault();
                void changeAuthority(query, "add");
              }}>
                <span><strong>{query}</strong> can be added.</span>
                <input aria-label="Name (optional)" placeholder="Name (optional)" value={name} disabled={busy}
                  onChange={(event) => setName(event.target.value)} />
                <button type="submit" className="btn" disabled={busy}>Add as authority</button>
              </form>
            ) : matches.length === 0 && <p className="mute">No matching authorities.</p>}
          </>
        ))}
      </section>
    </div>
  );
}
