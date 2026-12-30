'use client';

import { useEffect, useState } from 'react';
import {
    SharedOwnershipListing,
    SharedOwnershipSettings,
    formatTelHref,
    formatWhatsAppHref,
    getCategoryLabel,
    getInterestProgress,
    getListingGallery
} from '@/data/sharedOwnership';
import { supabase } from '@/lib/supabase';

interface ListingDetailModalProps {
    listing: SharedOwnershipListing;
    interestCount: number;
    isSaved: boolean;
    isSaving: boolean;
    settings: SharedOwnershipSettings;
    onClose: () => void;
    onToggleSave: (listingId: string) => void;
    onEnquire: (listing: SharedOwnershipListing) => void;
    onScheduleVisit: (listing: SharedOwnershipListing) => void;
}

export default function ListingDetailModal({
    listing,
    interestCount,
    isSaved,
    isSaving,
    settings,
    onClose,
    onToggleSave,
    onEnquire,
    onScheduleVisit
}: ListingDetailModalProps) {
    const gallery = getListingGallery(listing);
    const [activeSlide, setActiveSlide] = useState(0);
    const [brochureLoading, setBrochureLoading] = useState(false);
    const [brochureError, setBrochureError] = useState<string | null>(null);

    const progress = getInterestProgress(listing, interestCount);
    const whatsAppText = `Hello Orcabadger team, I am interested in "${listing.title}"${listing.code ? ` (${listing.code})` : ''} — ${listing.location}. Please share details.`;
    const whatsAppHref = formatWhatsAppHref(settings.whatsapp_number, whatsAppText);
    const telHref = formatTelHref(settings.contact_phone);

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

    const handleOpenBrochure = async () => {
        const raw = listing.brochure_url?.trim();
        if (!raw) return;

        setBrochureError(null);
        // External HTTPS link vs private Supabase storage path
        if (/^https?:\/\//i.test(raw)) {
            window.open(raw, '_blank', 'noopener,noreferrer');
            return;
        }

        setBrochureLoading(true);
        try {
            const { data, error } = await supabase.storage
                .from('listing-documents')
                .createSignedUrl(raw, 120);
            if (error || !data?.signedUrl) throw error || new Error('Could not generate link.');
            window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
        } catch (err: unknown) {
            setBrochureError(
                err instanceof Error ? err.message : 'Unable to open brochure PDF.'
            );
        } finally {
            setBrochureLoading(false);
        }
    };

    const nextSlide = () => setActiveSlide((prev) => (prev + 1) % gallery.length);
    const prevSlide = () => setActiveSlide((prev) => (prev - 1 + gallery.length) % gallery.length);

    return (
        <div
            className="so-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="so-detail-modal-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="so-modal-card so-detail-modal">
                <button
                    type="button"
                    className="so-modal-close"
                    aria-label="Close listing details"
                    onClick={onClose}
                >
                    ×
                </button>

                {gallery.length > 0 ? (
                    <div className="so-gallery-box">
                        <div className="so-gallery-main">
                            <img
                                src={gallery[activeSlide]}
                                alt={`${listing.title} photo ${activeSlide + 1}`}
                                className="so-gallery-main-img"
                            />
                            {gallery.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        className="so-gallery-nav prev"
                                        aria-label="Previous photo"
                                        onClick={prevSlide}
                                    >
                                        ‹
                                    </button>
                                    <button
                                        type="button"
                                        className="so-gallery-nav next"
                                        aria-label="Next photo"
                                        onClick={nextSlide}
                                    >
                                        ›
                                    </button>
                                    <span className="so-gallery-counter">
                                        {activeSlide + 1} / {gallery.length}
                                    </span>
                                </>
                            )}
                        </div>
                        {gallery.length > 1 && (
                            <div className="so-gallery-thumbs">
                                {gallery.map((url, idx) => (
                                    <button
                                        key={`${url}-${idx}`}
                                        type="button"
                                        className={`so-gallery-thumb ${idx === activeSlide ? 'active' : ''}`}
                                        onClick={() => setActiveSlide(idx)}
                                    >
                                        <img src={url} alt={`Thumbnail ${idx + 1}`} />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="so-gallery-empty">
                        {getCategoryLabel(listing.category)} · No photos uploaded yet
                    </div>
                )}

                <div className="so-detail-content">
                    <div className="so-listing-meta-top">
                        <span className="status-badge so-status-available">{listing.status}</span>
                        <span className="so-listing-code">
                            {getCategoryLabel(listing.category)}
                            {listing.code ? ` · ${listing.code}` : ''}
                        </span>
                    </div>

                    <h2 id="so-detail-modal-title">{listing.title}</h2>
                    <p className="project-subtitle">{listing.location}</p>

                    {listing.description && <p className="so-detail-desc">{listing.description}</p>}

                    {(progress.total || progress.current > 0) && (
                        <div className="so-interest-box">
                            <div className="so-interest-header">
                                <span>Co-Owner Interest Tracker</span>
                                <strong>
                                    {progress.total
                                        ? `${progress.current} of ${progress.total} slots expressed interest`
                                        : `${progress.current} member${progress.current === 1 ? '' : 's'} expressed interest`}
                                </strong>
                            </div>
                            {progress.total && (
                                <div className="so-interest-track" aria-hidden="true">
                                    <div
                                        className="so-interest-fill"
                                        style={{ width: `${progress.percent}%` }}
                                    />
                                </div>
                            )}
                            <span className="so-field-hint">
                                Interest indicator only — no payments or bookings are collected online.
                            </span>
                        </div>
                    )}

                    <dl className="so-listing-specs so-detail-specs">
                        <div>
                            <dt>Price</dt>
                            <dd>{listing.price_label?.trim() || 'Price on Request'}</dd>
                        </div>
                        <div>
                            <dt>Area / Size</dt>
                            <dd>{listing.area_label?.trim() || 'TBD'}</dd>
                        </div>
                        <div>
                            <dt>Group Size</dt>
                            <dd>{listing.group_size_label?.trim() || 'TBD'}</dd>
                        </div>
                        <div>
                            <dt>Share Split</dt>
                            <dd>{listing.share_structure_label?.trim() || 'Defined in final agreement'}</dd>
                        </div>
                    </dl>

                    {listing.amenities && listing.amenities.length > 0 && (
                        <div className="so-detail-block">
                            <h3>Highlights &amp; Amenities</h3>
                            <div className="so-amenities-wrap">
                                {listing.amenities.map((amenity) => (
                                    <span key={amenity} className="so-amenity-chip">
                                        {amenity}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {(listing.map_url?.trim() || listing.brochure_url?.trim()) && (
                        <div className="so-detail-resources">
                            {listing.map_url?.trim() && (
                                <a
                                    href={listing.map_url.trim()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="so-btn-secondary"
                                >
                                    Open on Google Maps ↗
                                </a>
                            )}
                            {listing.brochure_url?.trim() && (
                                <button
                                    type="button"
                                    className="so-btn-secondary"
                                    disabled={brochureLoading}
                                    onClick={() => {
                                        void handleOpenBrochure();
                                    }}
                                >
                                    {brochureLoading ? 'Opening PDF...' : 'Download Brochure / PDF'}
                                </button>
                            )}
                        </div>
                    )}

                    {brochureError && (
                        <p className="form-error" role="alert">
                            {brochureError}
                        </p>
                    )}

                    <div className="so-detail-actions">
                        <button
                            type="button"
                            className="so-btn-primary"
                            onClick={() => {
                                onClose();
                                onEnquire(listing);
                            }}
                        >
                            Enquire About This
                        </button>
                        <button
                            type="button"
                            className="so-btn-secondary"
                            onClick={() => {
                                onClose();
                                onScheduleVisit(listing);
                            }}
                        >
                            Schedule Site Visit
                        </button>
                        <button
                            type="button"
                            className={`so-btn-secondary ${isSaved ? 'saved' : ''}`}
                            disabled={isSaving}
                            onClick={() => onToggleSave(listing.id)}
                        >
                            {isSaving ? 'Saving...' : isSaved ? 'Saved ✓' : 'Save Listing'}
                        </button>
                        {whatsAppHref && (
                            <a
                                href={whatsAppHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="so-btn-whatsapp"
                            >
                                Ask on WhatsApp
                            </a>
                        )}
                        {telHref && (
                            <a href={telHref} className="so-btn-secondary">
                                Call Now
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
