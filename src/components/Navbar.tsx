'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
            if (menuOpen) setMenuOpen(false);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [menuOpen]);

    useEffect(() => {
        if (menuOpen) {
            document.body.classList.add('menu-open');
        } else {
            document.body.classList.remove('menu-open');
        }
    }, [menuOpen]);

    const toggleMenu = () => setMenuOpen(!menuOpen);

    return (
        <>
            <nav className={`navbar ${scrolled ? 'scrolled' : ''} ${menuOpen ? 'menu-active' : ''}`}>
                <div className="logo-container">
                    <Link href="/" className="brand-logo-link">
                        <img src="/new-ob-logo.png" alt="Orcabadger Logo" className="header-logo" />
                        <div className="brand-logo-text">
                            ORCABADGER
                            <span>DEVELOPERS</span>
                        </div>
                    </Link>
                </div>

                <button className={`mobile-menu-btn ${menuOpen ? 'active' : ''}`} onClick={toggleMenu} aria-label="Toggle Menu">
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
                    <a href="/#concept" onClick={() => setMenuOpen(false)}>Concept</a>
                    <a href="/#philosophy" onClick={() => setMenuOpen(false)}>Philosophy</a>
                    <a href="/#about" onClick={() => setMenuOpen(false)}>About</a>
                    <Link href="/shared-ownership" onClick={() => setMenuOpen(false)}>Shared Ownership</Link>

                    <div className="nav-dropdown">
                        <button className="nav-dropdown-trigger nav-highlight">
                            Signature Services
                            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M1 1L5 5L9 1" />
                            </svg>
                        </button>
                        <div className="nav-dropdown-content">
                            <Link href="/shared-ownership" onClick={() => setMenuOpen(false)}>
                                <span className="dropdown-title">Shared Ownership</span>
                                <span className="dropdown-desc">Co-own plots, flats, villas &amp; commercial properties</span>
                            </Link>
                            <Link href="/signature" onClick={() => setMenuOpen(false)}>
                                <span className="dropdown-title">Signature Desk</span>
                                <span className="dropdown-desc">Private Land Investment Desk (<span className="rupee-symbol">₹</span>10 Crore – <span className="rupee-symbol">₹</span>100 Crore)</span>
                            </Link>
                        </div>
                    </div>

                    <Link href="/testimonials" onClick={() => setMenuOpen(false)}>Testimonials</Link>
                    <a href="/#contact" className="nav-cta" onClick={() => setMenuOpen(false)}>Contact Us</a>
                    <ThemeToggle />
                </div>
            </nav>

            {menuOpen && <div className="menu-overlay" onClick={() => setMenuOpen(false)}></div>}
        </>
    );
}
