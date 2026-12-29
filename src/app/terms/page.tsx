'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';

export default function TermsOfService() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <>
            <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
                <div className="logo-container">
                    <Link href="/" className="brand-logo-link">
                        <img src="/new-ob-logo.png" alt="Orcabadger Logo" className="header-logo" />
                        <div className="brand-logo-text">
                            ORCABADGER
                            <span>DEVELOPERS</span>
                        </div>
                    </Link>
                </div>

                <div className="nav-links">
                    <Link href="/">Back to Home</Link>
                    <Link href="/#contact" className="nav-cta">Contact Us</Link>
                    <ThemeToggle />
                </div>
            </nav>

            <main className="policy-page">
                <section className="internal-hero">
                    <div className="container">
                        <span className="hero-label">Legal & Compliance</span>
                        <h1>Terms of Service</h1>
                        <p className="philosophy-intro">Last Updated: February 21, 2026</p>
                    </div>
                </section>

                <section className="content-section">
                    <div className="container">
                        <div className="policy-content">
                            <p className="lead-text">
                                These Terms of Service ("Terms") govern your use of the website and services provided by Orcabadger Developers LLP. By accessing or using our website, you agree to be bound by these Terms.
                            </p>

                            <div className="policy-block">
                                <h2>1. Real Estate Disclaimers</h2>
                                <p>
                                    All content on this website, including project descriptions, images, floor plans, and amenities for "Emerald Reserve" and other projects, is for informational purposes only. These do not constitute an offer, an invitation to offer, or a legal contract.
                                </p>
                                <ul className="check-list">
                                    <li>Projects are subject to RERA registration and approvals.</li>
                                    <li>Actual specifications and layouts may vary based on final approvals and construction requirements.</li>
                                    <li>Users are advised to personally verify project details with our sales team and RERA registration.</li>
                                </ul>
                            </div>

                            <div className="policy-block">
                                <h2>2. Shared Ownership Program</h2>
                                <p>
                                    Our Shared Ownership Program is a signature service designed to facilitate collaborative property purchases. Participation in this program is subject to:
                                </p>
                                <ul className="check-list">
                                    <li>Execution of separate legal agreements between the collaborating parties.</li>
                                    <li>Compliance with local property laws and registration requirements.</li>
                                    <li>Satisfactory verification of all participating buyers.</li>
                                </ul>
                            </div>

                            <div className="policy-block">
                                <h2>3. Use of Information</h2>
                                <p>
                                    By submitting your contact details (Name, Email, Phone Number), you authorize Orcabadger Developers LLP and its authorized partners to contact you via call, email, or SMS regarding project updates, even if you are registered on the DND (Do Not Disturb) registry.
                                </p>
                            </div>

                            <div className="policy-block">
                                <h2>4. Intellectual Property</h2>
                                <p>
                                    All brand names, logos, designs, and content (text and images) on this website are the intellectual property of Orcabadger Developers LLP. Any unauthorized use or reproduction is strictly prohibited.
                                </p>
                            </div>

                            <div className="policy-block">
                                <h2>5. Limitation of Liability</h2>
                                <p>
                                    Orcabadger Developers LLP shall not be liable for any direct, indirect, or consequential loss or damage arising from the use of this website or reliance on the information provided herein. Real estate investments are subject to market risks and regulatory changes.
                                </p>
                            </div>

                            <div className="policy-block">
                                <h2>6. Governing Law</h2>
                                <p>
                                    These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the courts in Navi Mumbai, Maharashtra.
                                </p>
                            </div>

                            <div className="policy-block">
                                <h2>7. Modifications</h2>
                                <p>
                                    We reserve the right to modify these Terms at any time without prior notice. Continued use of the website following any changes constitutes your acceptance of the updated Terms.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <footer className="footer">
                    <div className="container">
                        <div className="footer-bottom">
                            <p>&copy; 2026 Orcabadger Developers LLP. All rights reserved.</p>
                            <div className="footer-links">
                                <Link href="/privacy">Privacy Policy</Link>
                                <Link href="/terms">Terms of Service</Link>
                            </div>
                        </div>
                    </div>
                </footer>
            </main>
        </>
    );
}
