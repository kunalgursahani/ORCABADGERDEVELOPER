'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';
import Navbar from '@/components/Navbar';
import AppointmentForm from '@/components/AppointmentForm';

export default function Signature() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };

        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        const animateElements = document.querySelectorAll('.fade-in-up');
        animateElements.forEach(el => observer.observe(el));

        window.addEventListener('scroll', handleScroll);
        return () => {
            window.removeEventListener('scroll', handleScroll);
            observer.disconnect();
        };
    }, []);

    return (
        <>
            <Navbar />

            <main className="shared-ownership-page signature-page">
                <section className="internal-hero signature-hero">
                    <div className="container">
                        <span className="hero-label signature-label">A Private Land Investment Desk by Orcabadger Developers LLP</span>
                        <h1>Orcabadger Signature</h1>
                        <p className="philosophy-intro">Premium Land Investment Studio</p>
                        <div className="investment-range">
                            <span>Exclusively For Investors Deploying</span>
                            <strong><span className="rupee-symbol">₹</span>10 Crore – <span className="rupee-symbol">₹</span>100 Crore</strong>
                        </div>
                    </div>
                </section>

                <section className="content-section">
                    <div className="container">
                        <div className="content-grid">
                            <div className="main-content">
                                <p className="lead-text">Orcabadger Signature is an exclusive service designed for High Net Worth Investors who want to invest in land development projects without managing the complexities of execution.</p>
                                <p>From land acquisition to plotting, branding, marketing, and final sales, Orcabadger handles the entire lifecycle of the project.</p>

                                <div className="signature-philosophy">
                                    <div className="philosophy-card">
                                        <h3>You invest.</h3>
                                        <p>Secure high-potential land parcels curated by our experts.</p>
                                    </div>
                                    <div className="philosophy-card">
                                        <h3>We build & monetize.</h3>
                                        <p>We handle the end-to-end development, branding, and sales strategy.</p>
                                    </div>
                                </div>

                                <div className="features-block">
                                    <div className="section-title left">
                                        <span>Our Expertise</span>
                                        <h2>What We Do For You</h2>
                                    </div>

                                    <div className="signature-process-grid">
                                        <div className="process-card">
                                            <span className="process-num">01</span>
                                            <h3>Strategic Land Acquisition</h3>
                                            <p>We identify high-potential land parcels in emerging growth corridors with strong appreciation potential.</p>
                                            <ul className="bullet-list">
                                                <li>Legal due diligence</li>
                                                <li>Title verification</li>
                                                <li>Zoning & development feasibility</li>
                                                <li>Price negotiation</li>
                                            </ul>
                                        </div>

                                        <div className="process-card">
                                            <span className="process-num">02</span>
                                            <h3>Project Structuring</h3>
                                            <p>We convert raw land into a structured real estate product.</p>
                                            <ul className="bullet-list">
                                                <li>Layout planning</li>
                                                <li>Plot size optimization</li>
                                                <li>Access roads & infrastructure planning</li>
                                                <li>Government approvals where required</li>
                                            </ul>
                                        </div>

                                        <div className="process-card">
                                            <span className="process-num">03</span>
                                            <h3>Branding & Positioning</h3>
                                            <p>Every project is launched as a brand, not just a plot scheme.</p>
                                            <ul className="bullet-list">
                                                <li>Project naming & identity</li>
                                                <li>Brand design & positioning</li>
                                                <li>Launch strategy</li>
                                            </ul>
                                        </div>

                                        <div className="process-card">
                                            <span className="process-num">04</span>
                                            <h3>Marketing & Lead Generation</h3>
                                            <p>Orcabadger handles full-scale marketing across all channels.</p>
                                            <ul className="bullet-list">
                                                <li>Digital marketing campaigns</li>
                                                <li>Influencer & social media promotions</li>
                                                <li>Investor outreach</li>
                                                <li>Broker network activation</li>
                                            </ul>
                                        </div>

                                        <div className="process-card">
                                            <span className="process-num">05</span>
                                            <h3>Sales & Distribution</h3>
                                            <p>Our sales team manages end-to-end sales execution.</p>
                                            <ul className="bullet-list">
                                                <li>Lead qualification</li>
                                                <li>Site visits</li>
                                                <li>Negotiation & closing</li>
                                                <li>Payment plan structuring</li>
                                            </ul>
                                        </div>

                                        <div className="process-card">
                                            <span className="process-num">06</span>
                                            <h3>Operations & Documentation</h3>
                                            <p>All operational complexities are handled by our team.</p>
                                            <ul className="bullet-list">
                                                <li>Client onboarding</li>
                                                <li>Documentation</li>
                                                <li>Registration coordination</li>
                                                <li>Customer management</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div className="commitment-block signature-advantage">
                                    <div className="section-title">
                                        <span>The Orcabadger Advantage</span>
                                        <h2>Why Work With Us</h2>
                                    </div>
                                    <div className="advantage-grid">
                                        <div className="advantage-item">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                            <span>Access to off-market land opportunities</span>
                                        </div>
                                        <div className="advantage-item">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                            <span>Professional land development strategy</span>
                                        </div>
                                        <div className="advantage-item">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                            <span>Zero operational involvement for investors</span>
                                        </div>
                                        <div className="advantage-item">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                            <span>Structured marketing & sales execution</span>
                                        </div>
                                        <div className="advantage-item">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                            <span>Transparent reporting & profit sharing</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <aside className="sidebar">
                                <div className="sidebar-card gold">
                                    <h3>Ideal For</h3>
                                    <ul className="check-list">
                                        <li>HNIs deploying <span className="rupee-symbol">₹</span>10 Crore – <span className="rupee-symbol">₹</span>100 Crore</li>
                                        <li>Land owners looking to monetize</li>
                                        <li>Family offices seeking growth</li>
                                        <li>Strategic real estate investors</li>
                                    </ul>
                                </div>

                                <div className="sidebar-card dark">
                                    <h3>Our Mission</h3>
                                    <p>Transforming raw land into high-demand investment products through expertise and strategy.</p>
                                </div>
                            </aside>
                        </div>


                        <div id="appointment-section" className="form-section-container visible">
                            <div className="form-grid">
                                <div className="form-content">
                                    <span className="hero-label">Start Your Journey</span>
                                    <h2>Book Your Exclusive Appointment</h2>
                                    <p>Our Signature Desk is exclusively designed for investors looking to deploy high-value capital. Secure a private consultation with our experts to curate land opportunities aligned with your goals.</p>
                                    <ul className="signature-cta-list">
                                        <li>Direct expert consultation</li>
                                        <li>Curated land opportunities</li>
                                        <li>Investment growth strategy</li>
                                    </ul>
                                </div>
                                <div className="form-card-wrapper">
                                    <AppointmentForm />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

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

            <style jsx>{`
                .signature-page {
                    background-color: var(--color-off-white);
                }
                .signature-hero {
                    background: linear-gradient(rgba(0,0,0,0.65), rgba(0,0,0,0.65)), url('https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=2000&q=80');
                    background-size: cover;
                    background-position: center;
                    color: white;
                    padding: 14rem 0 10rem;
                    text-align: center;
                }
                .signature-hero h1 {
                    text-shadow: 0 4px 20px rgba(0,0,0,0.5);
                    font-size: clamp(3rem, 7vw, 4.5rem);
                }
                .signature-label {
                    color: #D4AF37;
                    border-color: #D4AF37;
                    font-weight: 600;
                    letter-spacing: 3px;
                    text-shadow: 0 2px 10px rgba(0,0,0,0.3);
                }
                .investment-range {
                    margin-top: 3rem;
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .investment-range span {
                    font-size: 0.9rem;
                    text-transform: uppercase;
                    letter-spacing: 2px;
                    opacity: 0.8;
                }
                .investment-range strong {
                    font-size: 2.5rem;
                    color: #D4AF37;
                    font-family: var(--font-heading);
                }
                .signature-philosophy {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 2rem;
                    margin: 4rem 0;
                }
                .philosophy-card {
                    background: var(--color-off-white);
                    padding: 2.5rem;
                    border: 1px solid var(--glass-border);
                    border-left: 4px solid #D4AF37;
                }
                [data-theme='dark'] .philosophy-card {
                    background: #111;
                }
                .philosophy-card h3 {
                    font-size: 1.5rem;
                    margin-bottom: 1rem;
                    color: #D4AF37;
                }
                .signature-process-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 3rem;
                    margin-top: 4rem;
                }
                .process-card {
                    position: relative;
                    padding: 2.5rem;
                    background: white;
                    border: 1px solid rgba(0,0,0,0.05);
                    transition: all 0.4s ease;
                }
                [data-theme='dark'] .process-card {
                    background: #151515;
                    border-color: rgba(255,255,255,0.05);
                }
                .process-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 20px 40px rgba(0,0,0,0.05);
                    border-color: #D4AF37;
                }
                .process-num {
                    font-size: 3rem;
                    font-weight: 800;
                    color: #D4AF37;
                    opacity: 0.15;
                    position: absolute;
                    top: 1.5rem;
                    right: 2rem;
                }
                .bullet-list {
                    margin-top: 1.5rem;
                    padding-left: 1.5rem;
                    list-style: disc;
                    color: var(--color-charcoal-light);
                }
                .bullet-list li {
                    margin-bottom: 0.5rem;
                }
                .gold {
                    background: #D4AF37 !important;
                    color: white !important;
                }
                .gold h3 {
                    color: white !important;
                }
                .gold .check-list li::before {
                    color: white !important;
                }
                .advantage-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 1.5rem;
                    margin-top: 2rem;
                }
                .advantage-item {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1.2rem;
                    background: rgba(212, 175, 55, 0.05);
                    border-radius: 4px;
                }
                .advantage-item svg {
                    color: #D4AF37;
                }
                .signature-cta-list {
                    margin-top: 2rem;
                    list-style: none;
                }
                .signature-cta-list li {
                    padding: 0.5rem 0;
                    padding-left: 2rem;
                    position: relative;
                }
                .signature-cta-list li::before {
                    content: '→';
                    position: absolute;
                    left: 0;
                    color: #D4AF37;
                }
                @media (max-width: 768px) {
                    .signature-philosophy, 
                    .signature-process-grid,
                    .advantage-grid {
                        grid-template-columns: 1fr;
                    }
                    .investment-range strong {
                        font-size: 1.8rem;
                    }
                }
            `}</style>
        </>
    );
}
