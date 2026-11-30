import Link from "next/link";
import { PortalText } from "../PortalText";

export default function UserFooter() {
    return (
        <footer className="site-footer">
            <div className="footer-brand"><div className="brand-mark small">IIT</div><div><div className="brand-hi">भारतीय प्रौद्योगिकी संस्थान रोपड़</div><div className="brand-en">Indian Institute of Technology Ropar</div></div></div>
            <div className="footer-links"><Link href="/user"><PortalText id="nav.home" /></Link><Link href="/user/book"><PortalText id="nav.book" /></Link><Link href="/user/status"><PortalText id="nav.status" /></Link><a href="mailto:guesthouse@iitrpr.ac.in"><PortalText id="home.contact" /></a><Link href="/authority/login">Authority Login</Link><Link href="/receptionist/login">Reception Login</Link></div>
        </footer>
    );
}
