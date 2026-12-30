'use client';

import { useState } from 'react';
import { SHARED_OWNERSHIP_FAQS } from '@/data/sharedOwnership';

export default function SharedOwnershipFAQ() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggleItem = (index: number) => {
        setOpenIndex((prev) => (prev === index ? null : index));
    };

    return (
        <section id="faq" className="so-section" aria-labelledby="so-faq-heading">
            <div className="section-title">
                <span>Common Questions</span>
                <h2 id="so-faq-heading">Frequently Asked Questions</h2>
                <p>Clear answers about how Shared Ownership works, accounts, and enquiries.</p>
            </div>

            <div className="so-faq-list">
                {SHARED_OWNERSHIP_FAQS.map((item, index) => {
                    const isOpen = openIndex === index;
                    const panelId = `so-faq-panel-${index}`;
                    const buttonId = `so-faq-btn-${index}`;

                    return (
                        <div key={item.question} className={`so-faq-item ${isOpen ? 'open' : ''}`}>
                            <button
                                id={buttonId}
                                type="button"
                                className="so-faq-question"
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                onClick={() => toggleItem(index)}
                            >
                                <span>{item.question}</span>
                                <span className="so-faq-icon" aria-hidden="true">
                                    {isOpen ? '−' : '+'}
                                </span>
                            </button>
                            {isOpen && (
                                <div id={panelId} role="region" aria-labelledby={buttonId} className="so-faq-answer">
                                    <p>{item.answer}</p>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
