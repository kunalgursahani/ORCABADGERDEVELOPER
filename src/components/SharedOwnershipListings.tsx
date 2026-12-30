'use client';

import { useMemo, useState } from 'react';
import {
    PROPERTY_CATEGORIES,
    PropertyCategory,
    SharedOwnershipListing,
    SharedOwnershipSettings,
    formatTelHref,
    formatWhatsAppHref,
    getCategoryLabel,
    getInterestProgress,
    getListingGallery
} from '@/data/sharedOwnership';

interface SharedOwnershipListingsProps {
    listings: SharedOwnershipListing[];
    interestCounts: Record<string, number>;
    settings: SharedOwnershipSettings;
    loading: boolean;
    error: string | null;
    savedListingIds: string[];
    savingListingId: string | null;
    saveError: string | null;
    compareIds: string[];
    onToggleCompare: (listingId: string) => void;
    onOpenCompare: () => void;
    onClearCompare: () => void;
    onRefresh: () => void;
    onToggleSave: (listingId: string) => void;
    onViewDetails: (listing: SharedOwnershipListing) => void;
    onScheduleVisit: (listing: SharedOwnershipListing) => void;
    onEnquireListing: (listing: SharedOwnershipListing) => void;
}

type FilterOption = 'all' | PropertyCategory;
type SortOption = 'newest' | 'available' | 'title';

function CategoryGlyph({ category }: { category: PropertyCategory }) {
    if (category === 'plot') {
        return (
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <polygon points="3 7 12 3 21 7 12 11 3 7" />
                <path d="M3 12l9 4 9-4" />
                <path d="M3 17l9 4 9-4" opacity="0.5" />
            </svg>
        );
    }
    if (category === 'flat') {
        return (
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <rect x="4" y="3" width="16" height="18" rx="1" />
                <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" />
                <path d="M10 21v-3h4v3" />
            </svg>
        );
    }
    if (category === 'villa') {
        return (
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <path d="M3 11L12 4l9 7" />
                <path d="M5 10v10h14V10" />
                <path d="M10 20v-5h4v5" />
                <path d="M2 20h20" opacity="0.4" />
            </svg>
        );
    }
    return (
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <rect x="3" y="6" width="10" height="15" />
            <rect x="13" y="10" width="8" height="11" />
            <path d="M6 10h4M6 14h4M16 14h2M16 17h2" />
        </svg>
    );
}

const getStatusClassName = (status: string) => {
    const normalized = status.toLowerCase();
    if (normalized === 'available') return 'status-badge so-status-available';
    if (normalized === 'closed') return 'status-badge so-status-closed';
    return 'status-badge so-status-coming';
};

export default function SharedOwnershipListings({
    listings,
    interestCounts,
    settings,
    loading,
    error,
    savedListingIds,
    savingListingId,
    saveError,
    compareIds,
    onToggleCompare,
    onOpenCompare,
    onClearCompare,
    onRefresh,
    onToggleSave,
    onViewDetails,
    onScheduleVisit,
    onEnquireListing
}: SharedOwnershipListingsProps) {
    const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('newest');
    const [brokenImageIds, setBrokenImageIds] = useState<string[]>([]);

    const visibleListings = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = listings.filter((item) => {
            if (activeFilter !== 'all' && item.category !== activeFilter) return false;
            if (!q) return true;
            return (
                item.title.toLowerCase().includes(q) ||
                item.location.toLowerCase().includes(q) ||
                (item.code ?? '').toLowerCase().includes(q) ||
                (item.description ?? '').toLowerCase().includes(q)
            );
        });

        const sorted = [...filtered];
        if (sortBy === 'available') {
            const rank: Record<string, number> = { Available: 0, 'Coming Soon': 1, Closed: 2 };
            sorted.sort((a, b) => (rank[a.status] ?? 3) - (rank[b.status] ?? 3));
        } else if (sortBy === 'title') {
            sorted.sort((a, b) => a.title.localeCompare(b.title));
        }
        return sorted;
    }, [listings, activeFilter, searchQuery, sortBy]);

    const filterTabs: { id: FilterOption; label: string }[] = [
        { id: 'all', label: `All (${listings.length})` },
        ...PROPERTY_CATEGORIES.map((cat) => ({
            id: cat.id as FilterOption,
            label: `${cat.shortLabel} (${listings.filter((l) => l.category === cat.id).length})`
        }))
    ];

    const handleImageError = (listingId: string) => {
        setBrokenImageIds((prev) => (prev.includes(listingId) ? prev : [...prev, listingId]));
    };

    const telHref = formatTelHref(settings.contact_phone);

    return (
        <section id="listings" className="so-section" aria-labelledby="so-listings-heading">
            <div className="section-title">
                <span>Member Catalogue</span>
                <h2 id="so-listings-heading">Shared Ownership Listings</h2>
                <p>Published opportunities across Plots, Flats, Villas, and Commercial Properties.</p>
            </div>

            <div className="so-search-sort-bar">
                <input
                    type="search"
                    className="so-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title, location, or code..."
                    aria-label="Search listings"
                />
                <select
                    className="so-select-input so-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort listings"
                >
                    <option value="newest">Sort: Newest First</option>
                    <option value="available">Sort: Available First</option>
                    <option value="title">Sort: Title (A–Z)</option>
                </select>
                <button
                    type="button"
                    className="so-refresh-btn"
                    onClick={onRefresh}
                    disabled={loading}
                >
                    {loading ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            <div className="so-listings-toolbar">
                <div className="so-filter-bar" role="tablist" aria-label="Filter listings by property type">
                    {filterTabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={activeFilter === tab.id}
                            className={`so-filter-btn ${activeFilter === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveFilter(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {compareIds.length > 0 && (
                <div className="so-compare-bar" role="status">
                    <span>
                        <strong>{compareIds.length}</strong> / 3 selected for comparison
                    </span>
                    <div className="so-compare-bar-actions">
                        <button
                            type="button"
                            className="so-btn-primary"
                            disabled={compareIds.length < 2}
                            onClick={onOpenCompare}
                        >
                            Compare ({compareIds.length})
                        </button>
                        <button
                            type="button"
                            className="so-btn-secondary"
                            onClick={onClearCompare}
                        >
                            Clear
                        </button>
                    </div>
                </div>
            )}

            {saveError && (
                <div className="so-error-banner" role="alert">
                    {saveError}
                </div>
            )}

            {loading ? (
                <div className="form-card-wrapper so-portal-loading">Loading member listings...</div>
            ) : error ? (
                <div className="so-placeholder-notice so-error-notice" role="alert">
                    <strong>Unable to load listings:</strong> {error}
                </div>
            ) : listings.length === 0 ? (
                <div className="form-card-wrapper so-empty-listings">
                    <h3>No Published Listings Yet</h3>
                    <p>
                        No published listings are available right now. Please check back soon or submit
                        an enquiry for upcoming opportunities.
                    </p>
                    <a href="#enquiry-form-section" className="so-btn-secondary">
                        Submit an Enquiry
                    </a>
                </div>
            ) : visibleListings.length === 0 ? (
                <div className="form-card-wrapper so-empty-listings">
                    <p>No listings match your current search or category filter.</p>
                    <button
                        type="button"
                        className="so-btn-secondary"
                        onClick={() => {
                            setActiveFilter('all');
                            setSearchQuery('');
                        }}
                    >
                        Reset Filters
                    </button>
                </div>
            ) : (
                <div className="so-listings-grid">
                    {visibleListings.map((listing) => {
                        const isSaved = savedListingIds.includes(listing.id);
                        const isSaving = savingListingId === listing.id;
                        const isCompared = compareIds.includes(listing.id);
                        const compareDisabled = !isCompared && compareIds.length >= 3;
                        const gallery = getListingGallery(listing);
                        const primaryImage = gallery[0] ?? null;
                        const hasValidImage = Boolean(primaryImage) && !brokenImageIds.includes(listing.id);
                        const progress = getInterestProgress(listing, interestCounts[listing.id] ?? 0);
                        const waText = `Hello Orcabadger team, I would like details about "${listing.title}"${listing.code ? ` (${listing.code})` : ''} — ${listing.location}.`;
                        const waHref = formatWhatsAppHref(settings.whatsapp_number, waText);

                        return (
                            <article key={listing.id} className="project-banner so-listing-card">
                                <button
                                    type="button"
                                    className={`so-listing-media so-media-clickable ${hasValidImage ? 'has-image' : ''}`}
                                    aria-label={`View details for ${listing.title}`}
                                    onClick={() => onViewDetails(listing)}
                                >
                                    {hasValidImage ? (
                                        <>
                                            <img
                                                src={primaryImage as string}
                                                alt={listing.title}
                                                className="so-listing-img"
                                                onError={() => handleImageError(listing.id)}
                                            />
                                            {gallery.length > 1 && (
                                                <span className="so-photo-count-pill">
                                                    {gallery.length} photos
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <CategoryGlyph category={listing.category} />
                                            <span className="so-media-caption">
                                                {getCategoryLabel(listing.category)} · View Details
                                            </span>
                                        </>
                                    )}
                                </button>

                                <div className="project-content so-listing-body">
                                    <div className="so-listing-meta-top">
                                        <span className={getStatusClassName(listing.status)}>
                                            {listing.status}
                                        </span>
                                        <label className="so-compare-check">
                                            <input
                                                type="checkbox"
                                                checked={isCompared}
                                                disabled={compareDisabled}
                                                onChange={() => onToggleCompare(listing.id)}
                                            />
                                            <span>Compare</span>
                                        </label>
                                    </div>

                                    {listing.code && (
                                        <span className="so-listing-code so-card-code">{listing.code}</span>
                                    )}

                                    <h3
                                        className="so-clickable-title"
                                        onClick={() => onViewDetails(listing)}
                                    >
                                        {listing.title}
                                    </h3>
                                    <p className="project-subtitle">{listing.location}</p>
                                    {listing.description && (
                                        <p className="so-listing-desc so-line-clamp">{listing.description}</p>
                                    )}

                                    {(progress.total || progress.current > 0) && (
                                        <div className="so-interest-box compact">
                                            <div className="so-interest-header">
                                                <span>Interest</span>
                                                <strong>
                                                    {progress.total
                                                        ? `${progress.current} of ${progress.total} slots`
                                                        : `${progress.current} interested`}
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
                                        </div>
                                    )}

                                    <dl className="so-listing-specs">
                                        <div>
                                            <dt>Category</dt>
                                            <dd>{getCategoryLabel(listing.category)}</dd>
                                        </div>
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
                                    </dl>

                                    <div className="so-listing-actions">
                                        <button
                                            type="button"
                                            className="so-btn-primary"
                                            onClick={() => onViewDetails(listing)}
                                        >
                                            View Details
                                        </button>
                                        <button
                                            type="button"
                                            className={`so-btn-secondary ${isSaved ? 'saved' : ''}`}
                                            onClick={() => onToggleSave(listing.id)}
                                            disabled={isSaving}
                                            aria-pressed={isSaved}
                                        >
                                            {isSaving
                                                ? 'Saving...'
                                                : isSaved
                                                  ? 'Saved ✓'
                                                  : 'Save'}
                                        </button>
                                    </div>

                                    <div className="so-listing-quick-row">
                                        <button
                                            type="button"
                                            className="so-link-action"
                                            onClick={() => onScheduleVisit(listing)}
                                        >
                                            Schedule Visit
                                        </button>
                                        <button
                                            type="button"
                                            className="so-link-action"
                                            onClick={() => onEnquireListing(listing)}
                                        >
                                            Enquire
                                        </button>
                                        {waHref && (
                                            <a
                                                href={waHref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="so-link-action wa"
                                            >
                                                WhatsApp ↗
                                            </a>
                                        )}
                                        {telHref && (
                                            <a href={telHref} className="so-link-action">
                                                Call
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
