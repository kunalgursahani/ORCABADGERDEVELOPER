'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';

export default function PrivacyPolicy() {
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
                        <h1>Privacy Policy</h1>
                        <p className="philosophy-intro">Last Updated: February 21, 2026</p>
                    </div>
                </section>

                <section className="content-section">
                    <div className="container">
                        <div className="policy-content">
                            <p className="lead-text">
                                At Orcabadger Developers LLP, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information in compliance with Indian laws and regulations, particularly concerning real estate transactions.
                            </p>

                            <div className="policy-block">
                                <h2>1. Compliance with Indian Laws</h2>
                                <p>This Privacy Policy is published in accordance with:</p>
                                <ul className="check-list">
                                    <li>The Information Technology Act, 2000 and Section 43A thereof.</li>
                                    <li>The Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011 (the "SPDI Rules").</li>
                                    <li>The Digital Personal Data Protection Act, 2023 ("DPDP Act").</li>
                                    <li>The Real Estate (Regulation and Development) Act, 2016 ("RERA").</li>
                                </ul>
                            </div>

                            <div className="policy-block">
                                <h2>2. Information We Collect</h2>
                                <p>We collect information that allows us to provide you with better services and project updates:</p>
                                <ul className="check-list">
                                    <li><strong>Personal Information:</strong> Name, email address, phone number, and mailing address provided by you through our contact forms or inquiries.</li>
                                    <li><strong>Investment Details:</strong> Your preferences regarding property types, sizes, and investment budgets.</li>
                                    <li><strong>Usage Data:</strong> Information about how you use our website, including IP addresses and browser types, collected through cookies and similar technologies.</li>
                                </ul>
                            </div>

                            <div className="policy-block">
                                <h2>3. Purpose of Data Collection</h2>
                                <p>Your data is collected for the following purposes:</p>
                                <ul className="check-list">
                                    <li>To facilitate property inquiries and provide details about "Emerald Reserve" and other projects.</li>
                                    <li>To manage participation in our Shared Ownership Program.</li>
                                    <li>To provide RERA-mandated disclosures and project milestone updates.</li>
                                    <li>To comply with regulatory requirements and verify the identity of potential buyers.</li>
                                </ul>
                            </div>

                            <div className="policy-block">
                                <h2>4. Data Sharing and Disclosure</h2>
                                <p>We respect your data and do not sell it to third parties. However, we may share your information with:</p>
                                <ul className="check-list">
                                    <li><strong>Project Partners:</strong> Authorized channel partners, legal consultants, and financial institutions involved in the property development and sale process.</li>
                                    <li><strong>Regulatory Authorities:</strong> RERA authorities or legal bodies when required by law or to protect our legal rights.</li>
                                </ul>
                            </div>

                            <div className="policy-block">
                                <h2>5. Security of Your Information</h2>
                                <p>
                                    Orcabadger Developers LLP implements reasonable security practices and procedures as required under the IT Act 2000 to protect your personal data from unauthorized access, loss, or disclosure. We use industry-standard encryption and security protocols to ensure your data remains safe.
                                </p>
                            </div>

                            <div className="policy-block">
                                <h2>6. RERA & Real Estate Transparency</h2>
                                <p>
                                    All information related to our real estate projects, including floor plans, amenities, and timelines, is provided in alignment with RERA's transparency guidelines. Any personal information collected during your inquiry will be used to keep you informed about RERA registration status and project progress.
                                </p>
                            </div>

                            <div className="policy-block">
                                <h2>7. Your Rights</h2>
                                <p>As a user, you have the right to:</p>
                                <ul className="check-list">
                                    <li>Request access to the personal information we hold about you.</li>
                                    <li>Request the correction of inaccurate or incomplete data.</li>
                                    <li>Withdraw your consent for us to process your data at any time.</li>
                                </ul>
                            </div>

                            <div className="policy-block">
                                <h2>8. Grievance Redressal</h2>
                                <p>
                                    If you have any questions or grievances regarding this Privacy Policy or our data handling practices, please contact our Grievance Officer:
                                </p>
                                <div className="contact-details-box">
                                    <p><strong>Grievance Officer:</strong> Shahrukh Khan</p>
                                    <p><strong>Email:</strong> contact@orcabadger.com</p>
                                    <p><strong>Address:</strong> Office 510, Niharika Mirage Juhi, Sector 10, Kharghar, Navi Mumbai, Maharashtra- 410210</p>
                                </div>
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
