"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { portalTextApi } from "@/lib/api/client";

const defaults = {
  "nav.home": "HOME",
  "nav.book": "BOOK ONLINE",
  "nav.status": "Booking Status",
  "hero.eyebrow": "WELCOME TO IIT ROPAR",
  "hero.title": "IIT ROPAR",
  "hero.subtitle": "GUEST HOUSE PORTAL",
  "hero.description": "Comfortable stay, modern facilities and a home away from home for our guests.",
  "home.roomCategories": "Room Categories",
  "home.guidelines": "Guidelines",
  "home.contact": "Contact Us",
  "home.tariffTitle": "Guest House Charges and Categories",
  "home.guidelinesTitle": "Booking Guidelines",
  "nav.signIn": "Sign in with Google",
  "nav.signOut": "Sign out",
  "book.title": "Book Accommodation",
  "book.intro": "Complete the reservation form in four steps. Calculation details are visible before submission.",
  "book.applicantHeading": "1. Applicant / Proposer Details",
  "book.informationHeading": "2. Booking Information",
  "book.stayHeading": "2. Stay & Arrival Schedule",
  "book.documentsHeading": "3. Upload Supporting Documents",
  "book.reviewHeading": "4. Review & Submit",
  "status.title": "Check Booking Status",
  "status.resultHeading": "Booking Status",
  "status.timelineHeading": "Status Timeline",
  "status.remarksHeading": "Remarks",
  "login.title": "Sign in to Guest House Portal",
  "login.intro": "Use your Google account to continue to the guest booking interface.",
  "login.accountHint": "Use your official @iitrpr.ac.in account.",
  "login.verifying": "Verifying your account…",
  "confirmation.title": "Booking Request Submitted Successfully!",
  "confirmation.summaryHeading": "Booking Summary",
  "confirmation.copyId": "Copy ID",
  "confirmation.viewStatus": "View Booking Status",
  "nav.backHome": "Back to Home",
  "error.title": "Something went wrong!",
  "error.intro": "We were unable to submit your request. Please check the details and try again. If the problem persists, contact the Guest House office.",
  "error.detailsHeading": "Error Details",
  "error.retry": "Try Again",
};

type TextKey = keyof typeof defaults;
type TextOverrides = Partial<Record<TextKey, string>>;
const PortalTextContext = createContext<TextOverrides>({});

export function PortalTextProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<TextOverrides>({});

  useEffect(() => {
    let active = true;
    portalTextApi.get().then((text) => {
      if (active) setOverrides(text);
    }).catch(() => {
      // Keep the built-in text when the endpoint is unavailable.
    });
    return () => { active = false; };
  }, []);

  return <PortalTextContext.Provider value={overrides}>{children}</PortalTextContext.Provider>;
}

export function PortalText({ id }: { id: TextKey }) {
  const overrides = useContext(PortalTextContext);
  return overrides[id] ?? defaults[id];
}
