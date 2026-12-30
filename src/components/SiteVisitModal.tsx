'use client';

import { useEffect, useState } from 'react';
import { SITE_VISIT_SLOTS, SharedOwnershipListing, SiteVisitSlot } from '@/data/sharedOwnership';
import { supabase } from '@/lib/supabase';

interface SiteVisitModalProps {
    listing: SharedOwnershipListing;
    userId: string;
    defaultName: string;
    defaultEmail: string;
    onClose: () => void;
    onScheduled: () => void;
}

export default function SiteVisitModal({
    listing,
    userId,
    defaultName,
    defaultEmail,
    onClose,
    onScheduled
}: SiteVisitModalProps) {
    const todayIso = new Date().toISOString().split('T')[0];

    const [visitorName, setVisitorName] = useState(defaultName);
    const [visitorEmail, setVisitorEmail] = useState(defaultEmail);
    const [visitorPhone, setVisitorPhone] = useState('');
    const [preferredDate, setPreferredDate] = useState('');
    const [preferredSlot, setPreferredSlot] = useState<SiteVisitSlot>(SITE_VISIT_SLOTS[0]);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);

        try {
            const { error: insertError } = await supabase
                .from('shared_ownership_site_visits')
                .insert([
                    {
                        user_id: userId,
                        listing_id: listing.id,
                        listing_title: listing.title,
                        visitor_name: visitorName.trim(),
                        visitor_email: visitorEmail.trim(),
                        visitor_phone: visitorPhone.trim(),
                        preferred_date: preferredDate,
                        preferred_slot: preferredSlot,
                        notes: notes.trim() || null
                    }
                ]);

            if (insertError) throw insertError;
            setSuccess(true);
            onScheduled();
        } catch (err: unknown) {
            const raw = err instanceof Error ? err.message : 'Unable to schedule site visit.';
            setError(
                raw.toLowerCase().includes('relation') || raw.toLowerCase().includes('schema cache')
                    ? 'Site visits table is not set up yet. Run supabase/shared_ownership_schema.sql in Supabase SQL Editor.'
                    : raw
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            className="so-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="so-visit-modal-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="so-modal-card so-compact-modal">
                <button
                    type="button"
                    className="so-modal-close"
                    aria-label="Close site visit dialog"
                    onClick={onClose}
                >
                    ×
                </button>

                <span className="so-portal-kicker">Site Visit Request</span>
                <h2 id="so-visit-modal-title">{listing.title}</h2>
                <p className="so-portal-note">
                    Pick a preferred date and time slot. Our team will confirm availability offline — no
                    payment or deposit is required.
                </p>

                {success ? (
                    <div className="form-success">
                        <div className="success-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                        </div>
                        <h3>Visit Request Sent</h3>
                        <p>
                            We received your request for <strong>{preferredDate}</strong> ({preferredSlot}
                            ). You can track its status inside your Member Portal.
                        </p>
                        <button type="button" className="btn-retry" onClick={onClose}>
                            Done
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="premium-form">
                        <div className="form-group">
                            <label htmlFor="visit-name">Full Name*</label>
                            <input
                                id="visit-name"
                                type="text"
                                required
                                value={visitorName}
                                onChange={(e) => setVisitorName(e.target.value)}
                            />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="visit-email">Email*</label>
                                <input
                                    id="visit-email"
                                    type="email"
                                    required
                                    value={visitorEmail}
                                    onChange={(e) => setVisitorEmail(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="visit-phone">Phone*</label>
                                <input
                                    id="visit-phone"
                                    type="tel"
                                    required
                                    placeholder="+91 XXXXX XXXXX"
                                    value={visitorPhone}
                                    onChange={(e) => setVisitorPhone(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="visit-date">Preferred Date*</label>
                                <input
                                    id="visit-date"
                                    type="date"
                                    required
                                    min={todayIso}
                                    value={preferredDate}
                                    onChange={(e) => setPreferredDate(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="visit-slot">Preferred Slot*</label>
                                <select
                                    id="visit-slot"
                                    className="so-select-input"
                                    value={preferredSlot}
                                    onChange={(e) => setPreferredSlot(e.target.value as SiteVisitSlot)}
                                >
                                    {SITE_VISIT_SLOTS.map((slot) => (
                                        <option key={slot} value={slot}>
                                            {slot}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="visit-notes">Notes (Optional)</label>
                            <textarea
                                id="visit-notes"
                                rows={3}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Any specific questions or number of visitors..."
                            />
                        </div>
                        {error && (
                            <p className="form-error" role="alert">
                                {error}
                            </p>
                        )}
                        <button type="submit" className="form-submit-btn" disabled={submitting}>
                            {submitting ? 'Requesting...' : 'Request Site Visit'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
