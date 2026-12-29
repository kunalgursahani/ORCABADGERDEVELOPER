'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import ThemeToggle from '@/components/ThemeToggle';
import Navbar from '@/components/Navbar';

export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' || target.tagName === 'BUTTON' || target.closest('.audience-card')) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);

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

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    // Only kept for the vertical-brand text, but Navbar handles its own state
  }, []);





  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Orcabadger Developers LLP',
    url: 'https://orcabadger-developers.vercel.app',
    logo: 'https://orcabadger-developers.vercel.app/new-ob-logo.png',
    description: 'Orcabadger Developers LLP creates peaceful, functional homes for Millennials and Gen Z.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Office 510, Niharika Mirage Juhi, Sector 10',
      addressLocality: 'Kharghar, Navi Mumbai, Maharashtra',
      postalCode: '410210',
      addressCountry: 'IN',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Sales',
      areaServed: 'IN',
      availableLanguage: ['en', 'hi'],
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div
        className={`custom-cursor ${isHovering ? 'hover' : ''}`}
        style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px` }}
      />
      <div className="vertical-brand">Orcabadger Developers LLP</div>
      <Navbar />

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-label">Everyday Living, Reimagined</span>
            <h1>Built for now.<br />Ready for what’s next.</h1>
            <p>Thoughtful homes shaped around modern lives.</p>
          </div>
          <div className="scroll-indicator">
            <span className="scroll-text">Scroll</span>
            <div className="scroll-line"></div>
          </div>
          <div className="hero-image-container">
            <div className="hero-image-overlay"></div>
            <img
              src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80"
              alt="Orcabadger Developers - Modern peaceful home design for Millennials"
              className="hero-image"
            />
          </div>
        </section>

        <section className="philosophy fade-in-up" id="philosophy">
          <div className="container">
            <div className="philosophy-header">
              <h2>Our Philosophy</h2>
              <p className="philosophy-intro">Modern life is evolving beyond constant pace toward balance, well-being, and a sense of community.</p>
            </div>
            <div className="philosophy-grid">
              <div className="philosophy-text">
                <p>As people grow and priorities evolve, the idea of home changes. What once centered on speed and convenience now values stability, connection, and well-being. A home is no longer just a place to live, but a space that supports how life unfolds over time.</p>
                <p>At Orcabadger Developers LLP, we design homes that grow with their communities—thoughtful environments that encourage peace, belonging, and a better way of living.</p>
              </div>
              <div className="philosophy-image">
                <img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80" alt="Orcabadger Developers Philosophy - Peaceful living space" />
              </div>
            </div>
          </div>
        </section>

        <section className="for-who fade-in-up" id="audience">
          <div className="container">
            <div className="section-title">
              <span>Targeted Design</span>
              <h2>Who We Build For</h2>
            </div>
            <div className="audience-grid">
              <div className="audience-card fade-in-up">
                <h3>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                  </svg>
                  Early Adulthood (20s–Early 30s)
                </h3>
                <p><strong>Exploration & Identity</strong></p>
                <p>Individuals shaping their careers and lifestyles, seeking well-designed spaces that reflect personal values, flexibility, and mindful living—homes that adapt as life evolves.</p>
              </div>
              <div className="audience-card fade-in-up">
                <h3>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  Mid Adulthood (Mid 30s–40s)
                </h3>
                <p><strong>Stability & Intent</strong></p>
                <p>Individuals entering a phase of clarity and grounded priorities—seeking peace, privacy, and purpose. Homes designed not as temporary addresses, but as long-term places to settle, grow, and belong.</p>
              </div>
              <div className="audience-card fade-in-up">
                <h3>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" opacity="0.4" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" opacity="0.4" />
                  </svg>
                  Growing Families & Future Planning
                </h3>
                <p><strong>Community & Continuity</strong></p>
                <p>Residents looking beyond immediate needs toward community, sustainability, and enduring value—spaces that support family life, well-being, and future generations.</p>
              </div>
              <div className="audience-card fade-in-up">
                <h3>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20v-5a4 4 0 0 0-4-4H4" />
                    <path d="M12 20V9a4 4 0 0 1 4-4h4" />
                  </svg>
                  Millennials
                </h3>
                <p><strong>Rooted Growth</strong></p>
                <p>Entering a phase of clarity and long-term thinking, Millennials seek peace, privacy, and purpose. They value stability over speed and look for land that supports permanent homes, community living, and lasting value—places to settle, grow, and belong.</p>
              </div>
              <div className="audience-card fade-in-up">
                <h3>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m12 3 1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3Z" />
                    <path d="M5 3v4" opacity="0.4" />
                    <path d="M19 19h4" opacity="0.4" />
                  </svg>
                  Gen Z
                </h3>
                <p><strong>Intentional Living</strong></p>
                <p>Value-driven and design-conscious, Gen Z prioritizes sustainability, mindful living, and authenticity. They seek spaces that reflect identity and lifestyle, offering flexibility, creativity, and a strong sense of place.</p>
              </div>
            </div>
            <div className="quote-block">
              <blockquote>"Our homes are built for people who don’t just want a house—they want a place that feels right."</blockquote>
            </div>
          </div>
        </section>

        <section className="concept fade-in-up" id="concept">
          <div className="container">
            <div className="concept-layout">
              <div className="concept-image">
                <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80" alt="Orcabadger Developers Concept - Modern evolving architecture" />
              </div>
              <div className="concept-content">
                <span>The Differentiator</span>
                <h2>A Home That Evolves With You</h2>
                <p>Our concept focuses on life stages, not trends.</p>
                <ul className="concept-list">
                  <li><strong>Thoughtful layouts</strong> that encourage calm living</li>
                  <li><strong>Natural light</strong>, ventilation, and open spaces</li>
                  <li><strong>Community-oriented</strong> yet private environments</li>
                  <li><strong>Longevity</strong> – Homes that feel peaceful at 40 and still inspiring at 60</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="differentiation fade-in-up">
          <div className="container">
            <div className="diff-grid">
              <div className="diff-item fade-in-up">
                <div className="diff-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <path d="M2 12c0-4.418 3.582-8 8-8s8 3.582 8 8-3.582 8-8 8-8-3.582-8-8z" />
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12" opacity="0.3" />
                    <path d="M12 8v8M8 12h8" strokeWidth="0.5" />
                    <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.1" />
                  </svg>
                </div>
                <h3>Emotion-first design</h3>
                <p>Homes designed around how you feel.</p>
              </div>
              <div className="diff-item fade-in-up">
                <div className="diff-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <path d="M12 3v18M3 12h18" opacity="0.2" />
                    <path d="M5 19L19 5M5 5l14 14" opacity="0.1" />
                    <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5z" strokeWidth="1.5" />
                    <path d="M12 2v20M2 12h20" strokeWidth="0.5" strokeDasharray="2 2" />
                  </svg>
                </div>
                <h3>Peaceful living focus</h3>
                <p>Less chaos, more balance.</p>
              </div>
              <div className="diff-item fade-in-up">
                <div className="diff-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                    <path d="M9 9h6v6H9z" fill="currentColor" fillOpacity="0.1" />
                    <path d="M12 2v2M2 12h2M12 20v2M20 12h2" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <h3>Millennial-centric thinking</h3>
                <p>Built for evolving priorities.</p>
              </div>
              <div className="diff-item fade-in-up">
                <div className="diff-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <path d="M3 21l9-9 9 9" />
                    <path d="M12 12V3" />
                    <path d="M7 8l5-5 5 5" strokeWidth="1.5" />
                    <path d="M2 21h20" opacity="0.3" />
                  </svg>
                </div>
                <h3>Long-term vision</h3>
                <p>Crafted for generational ownership.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="project fade-in-up" id="project">
          <div className="container">
            <div className="projects-grid">
              <a href="https://www.emeraldreserve.in/" target="_blank" rel="noopener noreferrer" className="project-card-link">
                <div className="project-banner">
                  <div className="project-image">
                    <img
                      src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
                      alt="Emerald Reserve Project"
                    />
                  </div>
                  <div className="project-content">
                    <div className="status-badge">Coming Soon</div>
                    <h2>Emerald Reserve</h2>
                    <p className="project-subtitle">The Quiet Living Project | The Balanced Life Community</p>
                    <div className="project-story">
                      <p>This project is designed for people entering the next chapter of life. After years of chasing growth, today’s homebuyer is asking: “Where can I live peacefully?”</p>
                      <p>Emerald Reserve is built around open spaces, silence, and natural light. This is not weekend living. This is everyday peace.</p>
                    </div>
                    <div className="view-project">
                      <span>Explore Project</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </a>

              <a href="/shared-ownership" className="project-card-link">
                <div className="project-banner">
                  <div className="project-image">
                    <img
                      src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80"
                      alt="Shared Ownership Program"
                    />
                  </div>
                  <div className="project-content">
                    <div className="status-badge">Innovation</div>
                    <h2>Shared Ownership</h2>
                    <p className="project-subtitle">Own Together. Live Better.</p>
                    <div className="project-story">
                      <p>Collaboratively purchase premium property with complete legal clarity and structured support. Smarter ownership starts here.</p>
                    </div>
                    <div className="view-project">
                      <span>Learn More</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </a>

              <a href="/signature" className="project-card-link">
                <div className="project-banner highlight-gold">
                  <div className="project-image">
                    <img
                      src="https://images.unsplash.com/photo-1464938050520-ef2270bb8ce8?auto=format&fit=crop&w=1200&q=80"
                      alt="Orcabadger Signature"
                    />
                  </div>
                  <div className="project-content">
                    <div className="status-badge gold">Signature Desk</div>
                    <h2>Orcabadger Signature</h2>
                    <p className="project-subtitle">A private land investment platform where Orcabadger partners with investors to acquire, develop and monetize land opportunities.</p>
                    <div className="project-story">
                      <p>Investment Size: <span className="rupee-symbol">₹</span>10Cr – <span className="rupee-symbol">₹</span>100Cr</p>
                    </div>
                    <div className="view-project">
                      <span>Enter Studio</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </section>

        <section className="testimonials fade-in-up" id="testimonials">
          <div className="container">
            <div className="section-title">
              <span>Testimonials</span>
              <h2>What Our Clients Say</h2>
            </div>
            <div className="testimonial-slider-container">
              <div className="testimonial-slider">
                <div className="testimonial-card">
                  <div className="quote-mark">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <path d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                      <path d="M15 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                    </svg>
                  </div>
                  <p className="testimonial-excerpt">
                    "In the search of a house in Mumbai Shahrukh just didn’t act like an advisor but went out of his way to get us a property taking the onus on himself..."
                  </p>
                  <div className="author-meta">
                    <div className="author-info">
                      <strong>Ravleen Sabharwal</strong>
                      <span>Advocate Supreme Court</span>
                    </div>
                  </div>
                  <Link href="/testimonials" className="read-more">
                    Read Full Story
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>

                <div className="testimonial-card">
                  <div className="quote-mark">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <path d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                      <path d="M15 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                    </svg>
                  </div>
                  <p className="testimonial-excerpt">
                    "Shahrukh has been our property advisor since 2022. He has shown us some great projects over the years. At his behest, we have invested..."
                  </p>
                  <div className="author-meta">
                    <div className="author-info">
                      <strong>Vaibhav Taimni</strong>
                      <span>Senior Vice President - IndusInd Bank</span>
                    </div>
                  </div>
                  <Link href="/testimonials" className="read-more">
                    Read Full Story
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>

                <div className="testimonial-card">
                  <div className="quote-mark">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <path d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                      <path d="M15 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                    </svg>
                  </div>
                  <p className="testimonial-excerpt">
                    "I'm beyond grateful to Shahrukh ji for his exceptional help to me in finding the right home. From start to finish, he was extremely helpful..."
                  </p>
                  <div className="author-meta">
                    <div className="author-info">
                      <strong>Mohit Sharma</strong>
                      <span>Programme Executive, Akashvani Mumbai</span>
                    </div>
                  </div>
                  <Link href="/testimonials" className="read-more">
                    Read Full Story
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>

                <div className="testimonial-card">
                  <div className="quote-mark">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <path d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                      <path d="M15 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                    </svg>
                  </div>
                  <p className="testimonial-excerpt">
                    "Shahrukh has guided us through some excellent and reliable projects and is extremely patient..."
                  </p>
                  <div className="author-meta">
                    <div className="author-info">
                      <strong>Shilpa Pawar</strong>
                      <span>Founder- Think it out, Creative Writing Classes</span>
                    </div>
                  </div>
                  <Link href="/testimonials" className="read-more">
                    Read Full Story
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>

                <div className="testimonial-card">
                  <div className="quote-mark">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <path d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                      <path d="M15 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                    </svg>
                  </div>
                  <p className="testimonial-excerpt">
                    "I truly appreciate the transparency and dedication shown throughout our home-buying journey. All legal and financial aspects were..."
                  </p>
                  <div className="author-meta">
                    <div className="author-info">
                      <strong>Sanjay Singh</strong>
                      <span>General Manager - Reliance</span>
                    </div>
                  </div>
                  <Link href="/testimonials" className="read-more">
                    Read Full Story
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="about fade-in-up" id="about">
          <div className="container">
            <div className="about-grid">
              <div className="about-content">
                <h2>About Orcabadger LLP</h2>
                <p>Orcabadger LLP is a trusted build-home property company focused on creating secure and future-ready real estate investments. We develop thoughtfully planned land and home projects where transparency, strong legal foundations, and long-term value come first.</p>
                <p>Our mission is simple — to help people invest with confidence and build homes in locations designed for growth, nature, and modern living. Every Orcabadger project is developed with careful planning, ethical practices, and an investor-first approach.</p>
                <p><strong>Build with trust. Invest with confidence. Grow with Orcabadger.</strong></p>
              </div>
              <div className="opportunity-note">
                <h3>Founder Story</h3>
                <p>Orcabadger LLP was founded with a vision to change how people experience real estate. The idea began with a simple observation — many buyers invest in property with uncertainty due to lack of transparency and proper guidance.</p>
                <p>The founder envisioned a company that would bridge this gap by combining professional planning, honest communication, and strong execution. Orcabadger was created to offer more than land or construction; it was built to provide clarity, security, and long-term value.</p>
                <p>Today, Orcabadger focuses on developing build-home opportunities where investors and homeowners can confidently turn land into a meaningful asset — a place to live, grow, and create lasting value for future generations.</p>
                <p><strong>Orcabadger LLP stands for trust, vision, and responsible development.</strong></p>
              </div>
            </div>

            <div className="team-section">
              <div className="section-title">
                <span>The Visionaries</span>
                <h2>Meet the Leadership</h2>
              </div>
              <div className="team-grid">
                <div className="team-card">
                  <div className="team-image">
                    <img src="/shahrukh.jpg" alt="Shahrukh Khan" className="shahrukh-img" />
                  </div>
                  <div className="team-info">
                    <h3>Shahrukh Khan</h3>
                    <span className="designation">Founder & Managing Partner</span>
                    <p>Real estate professional with over 10 years of experience in sales and marketing. Formerly associated with REA Group (Housing.com and PropTiger), with experience working alongside leading developers including Lodha, Hiranandani, and Godrej Properties. Has handled major markets such as Mumbai, Navi Mumbai, Pune, and Bangalore.</p>
                  </div>
                </div>

                <div className="team-card">
                  <div className="team-image">
                    <img src="/pritam.jpg" alt="Pritam Kar" className="pritam-img" />
                  </div>
                  <div className="team-info">
                    <h3>Pritam Kar</h3>
                    <span className="designation">Co-Founder & Partner</span>
                    <p>Pritam Kar brings over 10 years of experience in the construction and real estate industry, with hands-on expertise in residential project development and execution. After beginning his career in organized real estate sales, he joined his family’s builders and developers business, gaining end-to-end exposure to planning, coordination, on ground execution and sales management. With a strong presence in Ulwe and the Navi Mumbai region, he focuses on disciplined execution, quality development, and delivering long-term value to customers.</p>
                  </div>
                </div>

                <div className="team-card">
                  <div className="team-image">
                    <img
                      src="/yamini.jpg"
                      alt="Yamini Gujaran"
                      className="yamini-img"
                    />
                  </div>
                  <div className="team-info">
                    <h3>Yamini Gujaran</h3>
                    <span className="designation">Head – Creative & Branding</span>
                    <p>Yamini Gujaran oversees brand and creative direction, shaping the visual identity and communication for upcoming estates. With over a decade of experience across leading advertising agencies, she brings a strategic approach to branding—spanning logo design, graphic systems, and storytelling across digital and on-ground touchpoints.</p>
                    <p>She has worked with brands including House of Abhinandan Lodha, Rustomjee, and Runwal.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="contact fade-in-up" id="contact">
          <div className="container">
            <div className="contact-card">
              <div className="contact-info">
                <h2>Connect with us</h2>
                <p>Begin your journey towards a more balanced life.</p>
                <div className="office-address">
                  <strong>Office Address</strong>
                  <p>Office 510, Niharika Mirage Juhi, Sector 10, Kharghar, Navi Mumbai, Maharashtra- 410210</p>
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
