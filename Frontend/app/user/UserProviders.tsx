"use client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { UserAuthProvider } from "@/lib/auth/UserAuth";
import { PortalTextProvider } from "./PortalText";

export default function UserProviders({ children }: { children: React.ReactNode }) {
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? ""}>
      <UserAuthProvider><PortalTextProvider>{children}</PortalTextProvider></UserAuthProvider>
    </GoogleOAuthProvider>
  );
}
