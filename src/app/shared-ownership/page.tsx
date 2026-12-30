'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import Navbar from '@/components/Navbar';
import EnquiryForm from '@/components/EnquiryForm';
import SharedOwnershipCalculator from '@/components/SharedOwnershipCalculator';
import SharedOwnershipListings from '@/components/SharedOwnershipListings';
import SharedOwnershipFAQ from '@/components/SharedOwnershipFAQ';
import SharedOwnershipAuthPortal from '@/components/SharedOwnershipAuthPortal';
import ListingDetailModal from '@/components/ListingDetailModal';
import SiteVisitModal from '@/components/SiteVisitModal';
import ListingCompareModal from '@/components/ListingCompareModal';
import {
    PROPERTY_CATEGORIES,
    SharedOwnershipEnquiry,
    SharedOwnershipListing,
    SharedOwnershipSettings,
    SharedOwnershipSiteVisit
} from '@/data/sharedOwnership';
import { supabase } from '@/lib/supabase';

const categoryValueToFormLabel = (category: SharedOwnershipListing['category']) => {
    switch (category) {
        case 'plot':
            return 'Plot';
        case 'flat':
            return 'Flat';
        case 'villa':
            return 'Villa';
        case 'commercial':
            return 'Commercial';
    }
};

const formatSchemaError = (errMessage: string, tableName: string) => {
    const lower = errMessage.toLowerCase();
    if (
        lower.includes('relation') ||
        lower.includes('could not find the table') ||
        lower.includes('schema cache')
    ) {
        return `Table "${tableName}" is not set up in Supabase yet. Run supabase/shared_ownership_schema.sql in Supabase Dashboard → SQL Editor.`;
    }
    return errMessage;
};

const EMPTY_SETTINGS: SharedOwnershipSettings = {
    whatsapp_number: '',
    contact_phone: '',
    notification_email: ''
};

export default function SharedOwnership() {
    const [user, setUser] = useState<User | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    const [listings, setListings] = useState<SharedOwnershipListing[]>([]);
    const [interestCounts, setInterestCounts] = useState<Record<string, number>>({});
    const [settings, setSettings] = useState<SharedOwnershipSettings>(EMPTY_SETTINGS);
    const [listingsLoading, setListingsLoading] = useState(false);
    const [listingsError, setListingsError] = useState<string | null>(null);

    const [savedListingIds, setSavedListingIds] = useState<string[]>([]);
    const [savingListingId, setSavingListingId] = useState<string | null>(null);
    const [saveError, setSaveError] = useState<string | null>(null);

    const [myEnquiries, setMyEnquiries] = useState<SharedOwnershipEnquiry[]>([]);
    const [mySiteVisits, setMySiteVisits] = useState<SharedOwnershipSiteVisit[]>([]);
    const [enquiriesError, setEnquiriesError] = useState<string | null>(null);

    const [compareIds, setCompareIds] = useState<string[]>([]);
    const [compareModalOpen, setCompareModalOpen] = useState(false);
    const [detailListing, setDetailListing] = useState<SharedOwnershipListing | null>(null);
    const [visitListing, setVisitListing] = useState<SharedOwnershipListing | null>(null);

    const [loginPromptMessage, setLoginPromptMessage] = useState<string | null>(null);
    const [enquiryPrefillMessage, setEnquiryPrefillMessage] = useState('');
    const [enquiryPropertyType, setEnquiryPropertyType] = useState('Undecided');
    const [enquiryListingId, setEnquiryListingId] = useState<string | null>(null);
    const [enquiryListingTitle, setEnquiryListingTitle] = useState<string | null>(null);

    const loadMemberData = useCallback(async (currentUser: User) => {
        setListingsLoading(true);
        setListingsError(null);
        setSaveError(null);
        setEnquiriesError(null);

        const [
            listingsResult,
            savedResult,
            adminResult,
            enquiriesResult,
            visitsResult,
            settingsResult,
            interestResult
        ] = await Promise.all([
            supabase
                .from('shared_ownership_listings')
                .select(
                    'id, code, title, category, location, area_label, price_label, group_size_label, share_structure_label, status, description, image_url, gallery_urls, amenities, map_url, brochure_url, total_slots, interested_slots, is_published, created_at, updated_at'
                )
                .eq('is_published', true)
                .order('created_at', { ascending: false }),
            supabase
                .from('shared_ownership_saved_listings')
                .select('listing_id')
                .eq('user_id', currentUser.id),
            supabase
                .from('shared_ownership_admins')
                .select('user_id')
                .eq('user_id', currentUser.id)
                .maybeSingle(),
            supabase
                .from('shared_ownership_enquiries')
                .select(
                    'id, user_id, listing_id, listing_title, name, email, phone, property_type, message, status, admin_note, created_at'
                )
                .eq('user_id', currentUser.id)
                .order('created_at', { ascending: false }),
            supabase
                .from('shared_ownership_site_visits')
                .select(
                    'id, user_id, listing_id, listing_title, visitor_name, visitor_email, visitor_phone, preferred_date, preferred_slot, notes, status, admin_note, created_at'
                )
                .eq('user_id', currentUser.id)
                .order('created_at', { ascending: false }),
            supabase
                .from('shared_ownership_settings')
                .select('whatsapp_number, contact_phone, notification_email')
                .eq('id', 1)
                .maybeSingle(),
            supabase.rpc('get_listing_interest_counts')
        ]);

        // Keep member profile synced quietly for Admin Manage Users tab
        void supabase.from('shared_ownership_profiles').upsert(
            {
                id: currentUser.id,
                email: currentUser.email ?? null,
                full_name: (currentUser.user_metadata?.full_name as string | undefined)?.trim() || ''
            },
            { onConflict: 'id', ignoreDuplicates: true }
        );

        setIsAdmin(Boolean(!adminResult.error && adminResult.data));

        if (listingsResult.error) {
            setListings([]);
            setListingsError(
                formatSchemaError(listingsResult.error.message, 'shared_ownership_listings')
            );
        } else {
            setListings((listingsResult.data as SharedOwnershipListing[]) ?? []);
        }

        if (savedResult.error) {
            setSavedListingIds([]);
            setSaveError(
                formatSchemaError(savedResult.error.message, 'shared_ownership_saved_listings')
            );
        } else {
            setSavedListingIds((savedResult.data ?? []).map((row) => row.listing_id as string));
        }

        if (enquiriesResult.error) {
            setMyEnquiries([]);
            setEnquiriesError(
                formatSchemaError(enquiriesResult.error.message, 'shared_ownership_enquiries')
            );
        } else {
            setMyEnquiries((enquiriesResult.data as SharedOwnershipEnquiry[]) ?? []);
        }

        if (!visitsResult.error) {
            setMySiteVisits((visitsResult.data as SharedOwnershipSiteVisit[]) ?? []);
        } else {
            setMySiteVisits([]);
        }

        if (!settingsResult.error && settingsResult.data) {
            setSettings({
                whatsapp_number: (settingsResult.data.whatsapp_number as string) || '',
                contact_phone: (settingsResult.data.contact_phone as string) || '',
                notification_email: (settingsResult.data.notification_email as string) || ''
            });
        }

        if (!interestResult.error && Array.isArray(interestResult.data)) {
            const counts: Record<string, number> = {};
            for (const row of interestResult.data as { listing_id: string; interest_count: number }[]) {
                counts[row.listing_id] = Number(row.interest_count) || 0;
            }
            setInterestCounts(counts);
        }

        setListingsLoading(false);
    }, []);

    useEffect(() => {
        let isMounted = true;

        supabase.auth
            .getSession()
            .then(({ data }) => {
                if (!isMounted) return;
                setUser(data.session?.user ?? null);
                setAuthLoading(false);
            })
            .catch(() => {
                if (!isMounted) return;
                setAuthLoading(false);
            });

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!isMounted) return;
            setUser(session?.user ?? null);
            setAuthLoading(false);
        });

        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        const animateElements = document.querySelectorAll('.fade-in-up');
        animateElements.forEach((el) => observer.observe(el));

        return () => {
            isMounted = false;
            subscription.unsubscribe();
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        if (!user) {
            setIsAdmin(false);
            setListings([]);
            setListingsError(null);
            setInterestCounts({});
            setSettings(EMPTY_SETTINGS);
            setSavedListingIds([]);
            setSaveError(null);
            setMyEnquiries([]);
            setMySiteVisits([]);
            setEnquiriesError(null);
            setCompareIds([]);
            setCompareModalOpen(false);
            setDetailListing(null);
            setVisitListing(null);
            setEnquiryListingId(null);
            setEnquiryListingTitle(null);
            return;
        }

        void loadMemberData(user);
    }, [user, loadMemberData]);

    const handleToggleSave = async (listingId: string) => {
        if (!user) return;
        setSaveError(null);
        setSavingListingId(listingId);

        const isCurrentlySaved = savedListingIds.includes(listingId);

        try {
            if (isCurrentlySaved) {
                const { error } = await supabase
                    .from('shared_ownership_saved_listings')
                    .delete()
                    .eq('user_id', user.id)
                    .eq('listing_id', listingId);

                if (error) throw error;
                setSavedListingIds((prev) => prev.filter((id) => id !== listingId));
            } else {
                const { error } = await supabase
                    .from('shared_ownership_saved_listings')
                    .insert([{ user_id: user.id, listing_id: listingId }]);

                if (error) throw error;
                setSavedListingIds((prev) => (prev.includes(listingId) ? prev : [...prev, listingId]));
            }
        } catch (err: unknown) {
            const rawMessage = err instanceof Error ? err.message : 'Unable to update saved listing.';
            setSaveError(formatSchemaError(rawMessage, 'shared_ownership_saved_listings'));
        } finally {
            setSavingListingId(null);
        }
    };

    const handleToggleCompare = (listingId: string) => {
        setCompareIds((prev) => {
            if (prev.includes(listingId)) return prev.filter((id) => id !== listingId);
            if (prev.length >= 3) return prev;
            return [...prev, listingId];
        });
    };

    const handleOpenCompareFromSaved = () => {
        const idsToCompare = savedListingIds
            .filter((id) => listings.some((l) => l.id === id))
            .slice(0, 3);
        if (idsToCompare.length >= 2) {
            setCompareIds(idsToCompare);
            setCompareModalOpen(true);
        }
    };

    const handleEnquireListing = (listing: SharedOwnershipListing) => {
        const refCode = listing.code ? ` (${listing.code})` : '';
        setEnquiryListingId(listing.id);
        setEnquiryListingTitle(listing.title);
        setEnquiryPropertyType(categoryValueToFormLabel(listing.category));
        setEnquiryPrefillMessage(
            `I would like to enquire about ${listing.title}${refCode} — ${listing.location}. Please share full details and next steps.`
        );
        const target = document.getElementById('enquiry-form-section');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const compareListings = listings.filter((l) => compareIds.includes(l.id));
    const memberName = (user?.user_metadata?.full_name as string | undefined)?.trim() || '';
    const memberEmail = user?.email || '';

    return (
        <>
            <Navbar />

            <main className="shared-ownership-page">
                <section className="internal-hero so-hero">
                    <div className="container">
                        <span className="hero-label">A Signature Service by Orcabadger Developers LLP</span>
                        <h1>Shared Ownership Program</h1>
                        <p className="philosophy-intro">
                            Own Together Across Plots, Flats, Villas &amp; Commercial Properties.
                        </p>
                        <div className="so-hero-actions">
                            {user && (
                                <a href="#listings" className="so-hero-btn primary">
                                    View Listings
                                </a>
                            )}
                            <a
                                href="#member-portal"
                                className={`so-hero-btn ${user ? 'secondary' : 'primary'}`}
                            >
                                {user ? 'Member Portal' : 'Member Login'}
                            </a>
                            <a href="#enquiry-form-section" className="so-hero-btn secondary">
                                Send Enquiry
                            </a>
                        </div>
                        <p className="so-hero-footnote">
                            Information &amp; enquiry only · No online payments collected on this site
                        </p>
                    </div>
                </section>

                <nav className="so-subnav" aria-label="Shared Ownership page sections">
                    <div className="container so-subnav-inner">
                        <a href="#overview">What It Is</a>
                        <a href="#categories">Property Types</a>
                        <a href="#how-it-works">How It Works</a>
                        <a href="#member-portal">{user ? 'My Account' : 'Member Login'}</a>
                        {user && <a href="#listings">Listings</a>}
                        <a href="#calculator">Calculator</a>
                        <a href="#faq">FAQ</a>
                        <a href="#enquiry-form-section">Enquire</a>
                    </div>
                </nav>

                <section id="overview" className="content-section">
                    <div className="container">
                        <div className="content-grid">
                            <div className="main-content">
                                <p className="lead-text">
                                    At Orcabadger Developers LLP, our Shared Ownership model helps two or more
                                    individuals explore co-owning property together with clarity and structured
                                    documentation.
                                </p>
                                <p>
                                    Whether you are considering a <strong>plot</strong>, a{' '}
                                    <strong>residential flat</strong>, a <strong>villa</strong>, or a{' '}
                                    <strong>commercial property</strong>, we guide participating co-buyers
                                    through ownership structuring, legal agreements, responsibilities, and
                                    future exit planning.
                                </p>
                                <p className="highlight-text">
                                    Collaborative ownership across residential, land, and commercial assets.
                                </p>

                                <div id="how-it-works" className="features-block">
                                    <h2>How It Works</h2>
                                    <div className="process-grid">
                                        <div className="process-item">
                                            <span className="step-num">01</span>
                                            <h3>Choose a Property Type</h3>
                                            <p>
                                                Explore whether a Plot, Residential Flat, Villa, or Commercial
                                                Property fits your group&apos;s goals.
                                            </p>
                                        </div>
                                        <div className="process-item">
                                            <span className="step-num">02</span>
                                            <h3>Form Ownership Group</h3>
                                            <p>
                                                Collaborate with friends, family, or verified co-buyers through
                                                an offline discovery process.
                                            </p>
                                        </div>
                                        <div className="process-item">
                                            <span className="step-num">03</span>
                                            <h3>Structured Legal Agreement</h3>
                                            <p>
                                                Ownership shares, maintenance costs, usage rights, and exit
                                                terms are documented through formal legal agreements before any
                                                transaction.
                                            </p>
                                        </div>
                                        <div className="process-item">
                                            <span className="step-num">04</span>
                                            <h3>Ongoing Guidance</h3>
                                            <p>
                                                Receive coordination support for ownership administration,
                                                transfers, and structured exit discussions.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="features-block">
                                    <h2>Secure &amp; Transparent Ownership</h2>
                                    <p>All shared ownership arrangements are intended to clearly define:</p>
                                    <ul className="check-list">
                                        <li>Ownership share and title documentation</li>
                                        <li>Usage, occupancy, or leasing rules</li>
                                        <li>Shared financial and maintenance responsibilities</li>
                                        <li>Dispute resolution, exit, and transfer terms</li>
                                    </ul>
                                    <p>
                                        All final terms are subject to independent legal verification and formal
                                        off-platform execution.
                                    </p>
                                </div>
                            </div>

                            <aside className="sidebar">
                                <div className="sidebar-card">
                                    <h3>Why Shared Ownership?</h3>
                                    <ul className="check-list">
                                        <li>Lower individual capital outlay</li>
                                        <li>Options across Plot, Flat, Villa &amp; Commercial</li>
                                        <li>Clear documented co-ownership framework</li>
                                        <li>Legal guidance before commitment</li>
                                        <li>Defined transfer &amp; exit discussions</li>
                                        <li>Free enquiry — no online payments</li>
                                    </ul>
                                </div>

                                <div className="sidebar-card dark">
                                    <h3>Who It Is For</h3>
                                    <div className="audience-group">
                                        <h4>Families &amp; Friends</h4>
                                        <ul>
                                            <li>Buying residential flats or villas together</li>
                                            <li>Planning joint long-term land plots</li>
                                        </ul>
                                    </div>
                                    <div className="audience-group">
                                        <h4>Professionals &amp; Co-Buyers</h4>
                                        <ul>
                                            <li>Exploring structured shared ownership</li>
                                            <li>Considering commercial spaces collaboratively</li>
                                        </ul>
                                    </div>
                                </div>
                            </aside>
                        </div>

                        <section id="categories" className="so-section" aria-labelledby="so-categories-heading">
                            <div className="section-title">
                                <span>Eligible Assets</span>
                                <h2 id="so-categories-heading">What Can Be Co-Owned</h2>
                                <p>
                                    Shared Ownership enquiries are open across four property categories.
                                </p>
                            </div>
                            <div className="so-categories-grid">
                                {PROPERTY_CATEGORIES.map((category) => (
                                    <article key={category.id} className="audience-card so-category-card">
                                        <span className="so-category-tag">{category.shortLabel}</span>
                                        <h3>{category.label}</h3>
                                        <p>{category.summary}</p>
                                        <ul className="check-list so-compact-checklist">
                                            {category.highlights.map((point) => (
                                                <li key={point}>{point}</li>
                                            ))}
                                        </ul>
                                    </article>
                                ))}
                            </div>
                        </section>

                        <SharedOwnershipAuthPortal
                            user={user}
                            authLoading={authLoading}
                            isAdmin={isAdmin}
                            listings={listings}
                            savedListingIds={savedListingIds}
                            savingListingId={savingListingId}
                            myEnquiries={myEnquiries}
                            mySiteVisits={mySiteVisits}
                            enquiriesError={enquiriesError}
                            onToggleSave={handleToggleSave}
                            onEnquireListing={handleEnquireListing}
                            onOpenCompare={handleOpenCompareFromSaved}
                            loginPromptMessage={loginPromptMessage}
                            onClearLoginPrompt={() => setLoginPromptMessage(null)}
                        />

                        {user && (
                            <SharedOwnershipListings
                                listings={listings}
                                interestCounts={interestCounts}
                                settings={settings}
                                loading={listingsLoading}
                                error={listingsError}
                                savedListingIds={savedListingIds}
                                savingListingId={savingListingId}
                                saveError={saveError}
                                compareIds={compareIds}
                                onToggleCompare={handleToggleCompare}
                                onOpenCompare={() => setCompareModalOpen(true)}
                                onClearCompare={() => setCompareIds([])}
                                onRefresh={() => {
                                    void loadMemberData(user);
                                }}
                                onToggleSave={handleToggleSave}
                                onViewDetails={(listing) => setDetailListing(listing)}
                                onScheduleVisit={(listing) => setVisitListing(listing)}
                                onEnquireListing={handleEnquireListing}
                            />
                        )}

                        <section id="calculator" className="so-section">
                            <div className="so-placeholder-notice" role="note">
                                <strong>Illustrative Tool Only:</strong> The calculator below performs a simple
                                arithmetic split on numbers you enter. It does not reflect actual property
                                prices, fees, taxes, or promised returns.
                            </div>
                            <SharedOwnershipCalculator />
                        </section>

                        <SharedOwnershipFAQ />

                        <div className="commitment-block">
                            <div className="section-title">
                                <span>Our Commitment</span>
                                <h2>Transparency Before Commitment</h2>
                            </div>
                            <p>
                                Orcabadger Developers LLP does not collect online payments, guarantee returns,
                                or bypass due diligence. Every shared ownership discussion starts with honest
                                information and a conversation.
                            </p>
                            <p className="positioning-line">
                                Plots, Residential Flats, Villas, and Commercial Properties — structured
                                co-ownership guided with clarity.
                            </p>
                        </div>

                        <div id="enquiry-form-section" className="form-section-container visible">
                            <div className="form-grid">
                                <div className="form-content">
                                    <span className="hero-label">Get in Touch</span>
                                    <h2>Shared Ownership Enquiry</h2>
                                    <p>
                                        Interested in co-owning a Plot, Flat, Villa, or Commercial Property?
                                        Submit an enquiry and our team will contact you with verified details
                                        and legal process guidance.
                                    </p>
                                    <ul className="check-list">
                                        <li>No payment or booking fee required</li>
                                        <li>Guidance on co-ownership documentation</li>
                                        <li>Updates on real upcoming listings</li>
                                    </ul>
                                    {user && (
                                        <p className="so-prefill-note">
                                            Signed in as <strong>{memberEmail}</strong> — your name, email,
                                            and enquiry history sync with your account.
                                        </p>
                                    )}
                                </div>
                                <div className="form-card-wrapper">
                                    <EnquiryForm
                                        project="Shared Ownership"
                                        targetTable="shared_ownership_enquiries"
                                        userId={user?.id ?? null}
                                        listingId={enquiryListingId}
                                        listingTitle={enquiryListingTitle}
                                        defaultName={memberName}
                                        defaultEmail={memberEmail}
                                        defaultMessage={enquiryPrefillMessage}
                                        defaultPropertyType={enquiryPropertyType}
                                        showPropertyType={true}
                                        onSubmitted={() => {
                                            setEnquiryListingId(null);
                                            setEnquiryListingTitle(null);
                                            if (user) void loadMemberData(user);
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="so-legal-footer-note" role="note">
                            <strong>Important Disclaimer:</strong> This page is for informational and enquiry
                            purposes only and does not constitute a legal offer, solicitation, financial
                            advice, or guarantee of returns. No online payments are processed on this website.
                            Listings and brochures are visible only to signed-in members.
                        </div>
                    </div>
                </section>
            </main>

            {detailListing && (
                <ListingDetailModal
                    listing={detailListing}
                    interestCount={interestCounts[detailListing.id] ?? 0}
                    isSaved={savedListingIds.includes(detailListing.id)}
                    isSaving={savingListingId === detailListing.id}
                    settings={settings}
                    onClose={() => setDetailListing(null)}
                    onToggleSave={handleToggleSave}
                    onEnquire={handleEnquireListing}
                    onScheduleVisit={(listing) => setVisitListing(listing)}
                />
            )}

            {visitListing && user && (
                <SiteVisitModal
                    listing={visitListing}
                    userId={user.id}
                    defaultName={memberName}
                    defaultEmail={memberEmail}
                    onClose={() => setVisitListing(null)}
                    onScheduled={() => {
                        void loadMemberData(user);
                    }}
                />
            )}

            {compareModalOpen && compareListings.length >= 2 && (
                <ListingCompareModal
                    listings={compareListings}
                    interestCounts={interestCounts}
                    onClose={() => setCompareModalOpen(false)}
                    onRemove={(id) => {
                        setCompareIds((prev) => {
                            const next = prev.filter((item) => item !== id);
                            if (next.length < 2) setCompareModalOpen(false);
                            return next;
                        });
                    }}
                    onEnquire={handleEnquireListing}
                />
            )}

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
