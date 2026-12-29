'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import EnquiryForm from '@/components/EnquiryForm';
import ThemeToggle from '@/components/ThemeToggle';
import SharedOwnershipCalculator from '@/components/SharedOwnershipCalculator';
import Navbar from '@/components/Navbar';


export default function SharedOwnership() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };

        // Intersection Observer for fade-in animations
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

            <main className="shared-ownership-page">
                <section className="internal-hero">
                    <div className="container">
                        <span className="hero-label">A Signature Service by Orcabadger Developers LLP</span>
                        <h1>Shared Ownership Program</h1>
                        <p className="philosophy-intro">Own Together. Live Better.</p>
                    </div>
                </section>

                <section className="content-section">
                    <div className="container">
                        <div className="content-grid">
                            <div className="main-content">
                                <p className="lead-text">At Orcabadger Developers LLP, we understand that modern homebuyers value flexibility, accessibility, and smarter financial decisions.</p>
                                <p>Our Shared Ownership Program allows two or more individuals to collaboratively purchase a property with complete legal clarity and structured ownership support. We assist buyers throughout the process — from partner collaboration and ownership structuring to documentation and guidance.</p>
                                <p className="highlight-text">Homeownership is no longer limited to buying alone.</p>

                                <div className="features-block">
                                    <h2>How It Works</h2>
                                    <div className="process-grid">
                                        <div className="process-item">
                                            <span className="step-num">01</span>
                                            <h3>Choose Your Property</h3>
                                            <p>Select a home from Emerald Reserve or our upcoming projects.</p>
                                        </div>
                                        <div className="process-item">
                                            <span className="step-num">02</span>
                                            <h3>Form Ownership Group</h3>
                                            <p>Purchase with friends or family, or collaborate with verified buyers through our network.</p>
                                        </div>
                                        <div className="process-item">
                                            <span className="step-num">03</span>
                                            <h3>Structured Ownership Agreement</h3>
                                            <p>We provide support for ownership share structure, legal documentation, payment planning, and usage rights clarity.</p>
                                        </div>
                                        <div className="process-item">
                                            <span className="step-num">04</span>
                                            <h3>Ongoing Support</h3>
                                            <p>We assist with ownership management guidance, exit or transfer process, and smooth ownership transitions.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="features-block">
                                    <h2>Secure & Transparent Ownership</h2>
                                    <p>All shared purchases are supported by clear legal agreements defining:</p>
                                    <ul className="check-list">
                                        <li>Ownership share</li>
                                        <li>Usage rights</li>
                                        <li>Financial responsibilities</li>
                                        <li>Exit and transfer terms</li>
                                    </ul>
                                    <p>Our process ensures transparency and protection for every buyer.</p>
                                </div>
                            </div>

                            <aside className="sidebar">
                                <div className="sidebar-card">
                                    <h3>Why Shared Ownership?</h3>
                                    <ul className="check-list">
                                        <li>Lower individual investment cost</li>
                                        <li>Easier entry into property ownership</li>
                                        <li>Smarter financial planning</li>
                                        <li>Transparent ownership structure</li>
                                        <li>Professional legal support</li>
                                        <li>Flexible future exit options</li>
                                    </ul>
                                </div>

                                <div className="sidebar-card dark">
                                    <h3>Who It Is For</h3>
                                    <div className="audience-group">
                                        <h4>Millennials</h4>
                                        <ul>
                                            <li>Looking for smarter financial decisions</li>
                                            <li>Easier access to premium property</li>
                                            <li>Long-term asset creation</li>
                                        </ul>
                                    </div>
                                    <div className="audience-group">
                                        <h4>Gen Z</h4>
                                        <ul>
                                            <li>Early property ownership</li>
                                            <li>Collaborative lifestyle approach</li>
                                            <li>Flexible investment opportunities</li>
                                        </ul>
                                    </div>
                                </div>
                            </aside>
                        </div>

                        <SharedOwnershipCalculator />

                        <div className="commitment-block">
                            <div className="section-title">
                                <span>Our Commitment</span>
                                <h2>Redefining modern homeownership</h2>
                            </div>
                            <p>At Orcabadger Developers LLP, we are redefining modern homeownership by making premium residential spaces more accessible through innovative ownership models and customer-first solutions.</p>
                            <p className="positioning-line">Orcabadger Developers LLP enables collaborative property ownership through structured shared ownership solutions, making modern homes more accessible to today’s buyers.</p>
                        </div>

                        <div id="enquiry-form-section" className="form-section-container visible">
                            <div className="form-grid">
                                <div className="form-content">
                                    <span className="hero-label">Get in Touch</span>
                                    <h2>Shared Ownership Enquiry</h2>
                                    <p>Interested in our Shared Ownership Program? Fill out the form, and our team will guide you through the process, partner collaboration, and ownership structuring.</p>
                                    <ul className="check-list">
                                        <li>Personalized guidance</li>
                                        <li>Legal clarity on shared assets</li>
                                        <li>Investment planning support</li>
                                    </ul>
                                </div>
                                <div className="form-card-wrapper">
                                    <EnquiryForm />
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
        </>
    );
}
