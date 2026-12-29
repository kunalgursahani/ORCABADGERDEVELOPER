'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import Image from 'next/image';

const testimonials = [
  {
    quote: "I would like to start with the fact that in the search of a house in Mumbai shahrukh just didn’t act like an advisor but went out of his way to get us a property taking the onus on himself of looking for a best fit as per our needs. His holistic knowledge about the real estate arena is par excellence. Also initially when we weren’t able to get something which was as per our requirement he still remembered after 6 months and when he came across the project which was identical to out requirement he made it a point to reach out to us and made sure we get that very property. In nutshell in this journey Shahrukh has proved his professional capability at its best. I must thank Shahrukh for making this happen as it wouldn’t have been possible without his selfless efforts for his clients.",
    author: "Ravleen Sabharwal",
    title: "Advocate Supreme Court",
    image: "/ravleen.jpg.jpeg"
  },
  {
    quote: "Shahrukh has been our property advisor since 2022. He has shown us some great projects over the years. At his behest, we have invested in one property and it is, already, giving good returns before possession. Thank you, Shahrukh.",
    author: "Vaibhav Taimni",
    title: "Senior Vice President - IndusInd Bank",
    image: "/mohit.jpg.jpeg"
  },
  {
    quote: "I'm beyond grateful to Shahrukh ji for his exceptional help to me in finding the right home. From start to finish, he was extremely helpful, kind, and patient. I still remember his visits to my office and making me understand the complete geography of the place. What truly sets him apart is his genuine care and dedication and hence he has become like a family to us! The best part - he never forces you or pushes you into buying or taking a decision. All I can write is meet him and you will understand that this is not a paid review. Shahrukh is truly outstanding!",
    author: "Mohit Sharma",
    title: "Programme Executive, Akashvani Mumbai",
    image: "/vaibhav.jpg.jpeg"
  },
  {
    quote: "Shahrukh has guided us through some excellent and reliable projects and is extremely patient. I am truly blessed to have Shahrukh as not just an advisor, but as a close friend and guide. He is the perfect blend of warmth and professionalism. Rare in today's world!",
    author: "Shilpa Pawar",
    title: "Founder- Think it out, Creative Writing Classes. Mother & Homemaker.",
    image: "/shilpa.jpg.jpeg"
  },
  {
    quote: "I truly appreciate the transparency and dedication shown throughout our home-buying journey. All legal and financial aspects were clearly explained, making the process stress-free. I would strongly recommend their services to anyone looking for a reliable real estate consultant. As a person, he is extremely professional, honest, and committed. He listens patiently and always gives practical and genuine advice",
    author: "Sanjay Singh",
    title: "General Manager - Reliance",
    image: "/sanjay-enhanced.png"
  }
];

export default function TestimonialsClient() {
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' || target.tagName === 'BUTTON') {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);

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
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div
        className={`custom-cursor ${isHovering ? 'hover' : ''}`}
        style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px` }}
      />
      <div className="vertical-brand">Orcabadger Developers LLP</div>
      <Navbar />

      <main className="testimonials-page">
        <section className="testimonials-hero">
          <div className="container">
            <div className="hero-content fade-in-up">
              <span className="hero-label">Client Experiences</span>
              <h1>Voices of Trust.</h1>
              <p>Real stories from people who found their home with Orcabadger.</p>
            </div>
          </div>
          <div className="hero-bg-accent"></div>
        </section>

        <section className="testimonials-list">
          <div className="container">
            <div className="testimonials-grid">
              {testimonials.map((testimonial, index) => (
                <div key={index} className="testimonial-detail-card fade-in-up">
                  <div className="testimonial-quote-icon">
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5">
                      <path d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                      <path d="M15 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4c0 5-1 7-4 8" />
                    </svg>
                  </div>
                  <div className="testimonial-content">
                    <p className="testimonial-text">{testimonial.quote}</p>
                    <div className="testimonial-author">
                      <div className="author-image">
                         <Image src={testimonial.image} alt={testimonial.author} width={160} height={160} quality={100} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div className="author-info">
                        <h3>{testimonial.author}</h3>
                        <span>{testimonial.title}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-section fade-in-up">
          <div className="container">
            <div className="cta-card">
              <h2>Join our growing community</h2>
              <p>Experience the Orcabadger difference for yourself.</p>
              <Link href="/#contact" className="premium-button">Get in Touch</Link>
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
