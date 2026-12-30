'use client';

import { useEffect } from 'react';
import {
    SharedOwnershipListing,
    getCategoryLabel,
    getInterestProgress
} from '@/data/sharedOwnership';

interface ListingCompareModalProps {
    listings: SharedOwnershipListing[];
    interestCounts: Record<string, number>;
    onClose: () => void;
    onRemove: (listingId: string) => void;
    onEnquire: (listing: SharedOwnershipListing) => void;
}

export default function ListingCompareModal({
    listings,
    interestCounts,
    onClose,
    onRemove,
    onEnquire
}: ListingCompareModalProps) {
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

    const rows: { label: string; render: (item: SharedOwnershipListing) => string }[] = [
        { label: 'Category', render: (l) => getCategoryLabel(l.category) },
        { label: 'Status', render: (l) => l.status },
        { label: 'Location', render: (l) => l.location },
        { label: 'Price', render: (l) => l.price_label?.trim() || 'Price on Request' },
        { label: 'Area / Size', render: (l) => l.area_label?.trim() || 'TBD' },
        { label: 'Group Size', render: (l) => l.group_size_label?.trim() || 'TBD' },
        {
            label: 'Share Split',
            render: (l) => l.share_structure_label?.trim() || 'Defined in agreement'
        },
        {
            label: 'Co-Owner Interest',
            render: (l) => {
                const progress = getInterestProgress(l, interestCounts[l.id] ?? 0);
                if (progress.total) return `${progress.current} / ${progress.total} slots`;
                return progress.current > 0 ? `${progress.current} interested` : '—';
            }
        },
        {
            label: 'Amenities',
            render: (l) =>
                l.amenities && l.amenities.length > 0 ? l.amenities.join(', ') : '—'
        }
    ];

    return (
        <div
            className="so-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="so-compare-modal-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="so-modal-card so-compare-modal">
                <button
                    type="button"
                    className="so-modal-close"
                    aria-label="Close comparison"
                    onClick={onClose}
                >
                    ×
                </button>

                <span className="so-portal-kicker">Side-by-Side Comparison</span>
                <h2 id="so-compare-modal-title">Compare Selected Listings ({listings.length})</h2>

                <div className="so-compare-scroll">
                    <table className="so-compare-table">
                        <thead>
                            <tr>
                                <th>Feature</th>
                                {listings.map((item) => (
                                    <th key={item.id}>
                                        <div className="so-compare-col-head">
                                            {item.image_url && (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.title}
                                                    className="so-compare-thumb"
                                                />
                                            )}
                                            <strong>{item.title}</strong>
                                            <button
                                                type="button"
                                                className="so-link-muted"
                                                onClick={() => onRemove(item.id)}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row) => (
                                <tr key={row.label}>
                                    <td className="so-compare-row-label">{row.label}</td>
                                    {listings.map((item) => (
                                        <td key={`${row.label}-${item.id}`}>{row.render(item)}</td>
                                    ))}
                                </tr>
                            ))}
                            <tr>
                                <td className="so-compare-row-label">Action</td>
                                {listings.map((item) => (
                                    <td key={`action-${item.id}`}>
                                        <button
                                            type="button"
                                            className="so-btn-primary"
                                            onClick={() => {
                                                onClose();
                                                onEnquire(item);
                                            }}
                                        >
                                            Enquire
                                        </button>
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
