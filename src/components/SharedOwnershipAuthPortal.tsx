'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import {
    PROPERTY_CATEGORIES,
    SharedOwnershipEnquiry,
    SharedOwnershipListing,
    SharedOwnershipSiteVisit
} from '@/data/sharedOwnership';

interface SharedOwnershipAuthPortalProps {
    user: User | null;
    authLoading: boolean;
    isAdmin: boolean;
    listings: SharedOwnershipListing[];
    savedListingIds: string[];
    savingListingId: string | null;
    myEnquiries: SharedOwnershipEnquiry[];
    mySiteVisits: SharedOwnershipSiteVisit[];
    enquiriesError: string | null;
    onToggleSave: (listingId: string) => void;
    onEnquireListing: (listing: SharedOwnershipListing) => void;
    onOpenCompare: () => void;
    loginPromptMessage: string | null;
    onClearLoginPrompt: () => void;
}

type AuthMode = 'login' | 'reset';
type DashboardTab = 'overview' | 'saved' | 'enquiries' | 'visits';

const getStatusBadgeClass = (status: string) => {
    const lower = status.toLowerCase();
    if (lower === 'confirmed' || lower === 'contacted' || lower === 'completed') {
        return 'status-badge so-badge-live';
    }
    if (lower === 'closed' || lower === 'cancelled') {
        return 'status-badge so-status-closed';
    }
    return 'status-badge so-status-coming';
};

export default function SharedOwnershipAuthPortal({
    user,
    authLoading,
    isAdmin,
    listings,
    savedListingIds,
    savingListingId,
    myEnquiries,
    mySiteVisits,
    enquiriesError,
    onToggleSave,
    onEnquireListing,
    onOpenCompare,
    loginPromptMessage,
    onClearLoginPrompt
}: SharedOwnershipAuthPortalProps) {
    const [mode, setMode] = useState<AuthMode>('login');
    const [dashboardTab, setDashboardTab] = useState<DashboardTab>('overview');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const savedListings = listings.filter((item) => savedListingIds.includes(item.id));
    const displayName =
        (user?.user_metadata?.full_name as string | undefined)?.trim() ||
        user?.email?.split('@')[0] ||
        'Member';

    const switchMode = (nextMode: AuthMode) => {
        setMode(nextMode);
        setError(null);
        setNotice(null);
        onClearLoginPrompt();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setNotice(null);
        onClearLoginPrompt();
        setSubmitting(true);

        try {
            if (mode === 'login') {
                const { error: signInError } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password
                });
                if (signInError) throw signInError;
                setPassword('');
                setNotice('Signed in successfully.');
            } else {
                const redirectTo =
                    typeof window !== 'undefined'
                        ? `${window.location.origin}/shared-ownership#member-portal`
                        : undefined;
                const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
                    redirectTo
                });
                if (resetError) throw resetError;
                setNotice('If an account exists for this email, a password reset link has been sent.');
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Unable to complete request. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleSignOut = async () => {
        setError(null);
        setNotice(null);
        setSubmitting(true);
        try {
            const { error: signOutError } = await supabase.auth.signOut();
            if (signOutError) throw signOutError;
            setDashboardTab('overview');
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Could not sign out. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const scrollToSection = (sectionId: string) => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <section id="member-portal" className="so-section" aria-labelledby="so-portal-heading">
            <div className="section-title">
                <span>Member Access</span>
                <h2 id="so-portal-heading">Shared Ownership Account Portal</h2>
                <p>
                    Invite-only member login. Accounts are created by the Orcabadger admin — submit an
                    enquiry below to request member access.
                </p>
            </div>

            {authLoading ? (
                <div className="form-card-wrapper so-portal-loading">Checking account session...</div>
            ) : user ? (
                <div className="form-card-wrapper so-dashboard-card">
                    <div className="so-dashboard-header">
                        <div className="so-user-summary">
                            <div className="so-user-avatar" aria-hidden="true">
                                {displayName.slice(0, 1).toUpperCase()}
                            </div>
                            <div>
                                <span className="so-portal-kicker">Signed In</span>
                                <h3>Welcome, {displayName}</h3>
                                <p className="so-user-email">{user.email}</p>
                            </div>
                        </div>

                        <div className="so-admin-top-actions">
                            {isAdmin && (
                                <Link href="/shared-ownership/admin" className="so-btn-primary">
                                    Open Admin Panel
                                </Link>
                            )}
                            <button
                                type="button"
                                className="so-btn-secondary"
                                onClick={handleSignOut}
                                disabled={submitting}
                            >
                                {submitting ? 'Signing out...' : 'Sign Out'}
                            </button>
                        </div>
                    </div>

                    {error && <p className="form-error so-portal-feedback">{error}</p>}

                    <div className="so-portal-tabs" role="tablist" aria-label="Member portal sections">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={dashboardTab === 'overview'}
                            className={`so-tab-btn ${dashboardTab === 'overview' ? 'active' : ''}`}
                            onClick={() => setDashboardTab('overview')}
                        >
                            Overview
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={dashboardTab === 'saved'}
                            className={`so-tab-btn ${dashboardTab === 'saved' ? 'active' : ''}`}
                            onClick={() => setDashboardTab('saved')}
                        >
                            Saved ({savedListings.length})
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={dashboardTab === 'enquiries'}
                            className={`so-tab-btn ${dashboardTab === 'enquiries' ? 'active' : ''}`}
                            onClick={() => setDashboardTab('enquiries')}
                        >
                            My Enquiries ({myEnquiries.length})
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={dashboardTab === 'visits'}
                            className={`so-tab-btn ${dashboardTab === 'visits' ? 'active' : ''}`}
                            onClick={() => setDashboardTab('visits')}
                        >
                            Site Visits ({mySiteVisits.length})
                        </button>
                    </div>

                    {dashboardTab === 'overview' && (
                        <div className="so-dashboard-panel">
                            <div className="so-admin-stats">
                                <div className="so-stat-box">
                                    <span className="so-stat-label">Saved Listings</span>
                                    <strong className="so-stat-value">{savedListings.length}</strong>
                                </div>
                                <div className="so-stat-box">
                                    <span className="so-stat-label">My Enquiries</span>
                                    <strong className="so-stat-value">{myEnquiries.length}</strong>
                                </div>
                                <div className="so-stat-box">
                                    <span className="so-stat-label">Site Visits</span>
                                    <strong className="so-stat-value">{mySiteVisits.length}</strong>
                                </div>
                                <div className="so-stat-box">
                                    <span className="so-stat-label">Online Payments</span>
                                    <strong className="so-stat-value">None</strong>
                                </div>
                            </div>

                            <p className="so-portal-note">
                                Your saved listings, enquiries, and site visit requests sync securely across
                                all devices through Supabase.
                            </p>

                            <div className="so-dashboard-actions">
                                <button
                                    type="button"
                                    className="so-btn-primary"
                                    onClick={() => scrollToSection('listings')}
                                >
                                    Browse Listings
                                </button>
                                <button
                                    type="button"
                                    className="so-btn-secondary"
                                    onClick={() => scrollToSection('enquiry-form-section')}
                                >
                                    Submit New Enquiry
                                </button>
                            </div>
                        </div>
                    )}

                    {dashboardTab === 'saved' && (
                        <div className="so-dashboard-panel">
                            {savedListings.length === 0 ? (
                                <div className="so-empty-state">
                                    <p>You have not saved any listings yet.</p>
                                    <button
                                        type="button"
                                        className="so-btn-secondary"
                                        onClick={() => scrollToSection('listings')}
                                    >
                                        View Listings
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="so-saved-list">
                                        {savedListings.map((listing) => {
                                            const categoryLabel =
                                                PROPERTY_CATEGORIES.find((c) => c.id === listing.category)
                                                    ?.shortLabel ?? listing.category;
                                            return (
                                                <div key={listing.id} className="so-saved-item">
                                                    <div>
                                                        <span className="so-listing-code">
                                                            {categoryLabel}
                                                            {listing.code ? ` · ${listing.code}` : ''}
                                                        </span>
                                                        <h4>{listing.title}</h4>
                                                        <p>
                                                            {listing.location} ·{' '}
                                                            {listing.price_label || 'Price on Request'}
                                                        </p>
                                                    </div>
                                                    <div className="so-saved-actions">
                                                        <button
                                                            type="button"
                                                            className="so-btn-primary"
                                                            onClick={() => onEnquireListing(listing)}
                                                        >
                                                            Enquire
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="so-btn-secondary"
                                                            onClick={() => onToggleSave(listing.id)}
                                                            disabled={savingListingId === listing.id}
                                                        >
                                                            {savingListingId === listing.id
                                                                ? 'Removing...'
                                                                : 'Remove'}
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    {savedListings.length >= 2 && (
                                        <div className="so-dashboard-actions">
                                            <button
                                                type="button"
                                                className="so-btn-secondary"
                                                onClick={onOpenCompare}
                                            >
                                                Compare Saved Listings
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {dashboardTab === 'enquiries' && (
                        <div className="so-dashboard-panel">
                            {enquiriesError && (
                                <div className="so-error-banner" role="alert">
                                    {enquiriesError}
                                </div>
                            )}
                            {myEnquiries.length === 0 ? (
                                <div className="so-empty-state">
                                    <p>You have not submitted any enquiries while signed in yet.</p>
                                    <button
                                        type="button"
                                        className="so-btn-secondary"
                                        onClick={() => scrollToSection('enquiry-form-section')}
                                    >
                                        Go to Enquiry Form
                                    </button>
                                </div>
                            ) : (
                                <div className="so-saved-list">
                                    {myEnquiries.map((record) => (
                                        <div key={record.id} className="so-saved-item">
                                            <div>
                                                <div className="so-admin-badges">
                                                    <span className={getStatusBadgeClass(record.status)}>
                                                        {record.status}
                                                    </span>
                                                    <span className="so-listing-code">
                                                        {record.property_type} ·{' '}
                                                        {new Date(record.created_at).toLocaleDateString(
                                                            'en-IN',
                                                            {
                                                                day: '2-digit',
                                                                month: 'short',
                                                                year: 'numeric'
                                                            }
                                                        )}
                                                    </span>
                                                </div>
                                                <h4>{record.listing_title || 'General Shared Ownership Enquiry'}</h4>
                                                {record.message && <p>{record.message}</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {dashboardTab === 'visits' && (
                        <div className="so-dashboard-panel">
                            {mySiteVisits.length === 0 ? (
                                <div className="so-empty-state">
                                    <p>No site visit requests yet.</p>
                                    <button
                                        type="button"
                                        className="so-btn-secondary"
                                        onClick={() => scrollToSection('listings')}
                                    >
                                        Browse Listings
                                    </button>
                                </div>
                            ) : (
                                <div className="so-saved-list">
                                    {mySiteVisits.map((visit) => (
                                        <div key={visit.id} className="so-saved-item">
                                            <div>
                                                <div className="so-admin-badges">
                                                    <span className={getStatusBadgeClass(visit.status)}>
                                                        {visit.status}
                                                    </span>
                                                    <span className="so-listing-code">
                                                        {visit.preferred_date} · {visit.preferred_slot}
                                                    </span>
                                                </div>
                                                <h4>{visit.listing_title}</h4>
                                                {visit.notes && <p>{visit.notes}</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ) : (
                <div className="so-portal-grid">
                    <div className="sidebar-card dark so-portal-info">
                        <span className="so-portal-kicker light">Invite-Only Member Access</span>
                        <h3>How to get a member login</h3>
                        <ul className="check-list so-checklist-light">
                            <li>Public sign-up is disabled for privacy &amp; verification</li>
                            <li>Submit an enquiry below to request member access</li>
                            <li>Our admin creates your account and shares login details</li>
                            <li>Once signed in, view listings, galleries &amp; PDFs</li>
                            <li>Zero fees, zero deposits, no payment required</li>
                        </ul>
                        <p className="so-portal-disclaimer">
                            You can read all Shared Ownership info and send an enquiry without logging in.
                        </p>
                    </div>

                    <div className="form-card-wrapper so-auth-card">
                        {loginPromptMessage && (
                            <div className="so-notice-banner" role="status">
                                {loginPromptMessage}
                            </div>
                        )}

                        <div className="so-auth-tabs" role="tablist" aria-label="Account options">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === 'login'}
                                className={`so-tab-btn ${mode === 'login' ? 'active' : ''}`}
                                onClick={() => switchMode('login')}
                            >
                                Sign In
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === 'reset'}
                                className={`so-tab-btn ${mode === 'reset' ? 'active' : ''}`}
                                onClick={() => switchMode('reset')}
                            >
                                Reset Password
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="premium-form">
                            <div className="form-group">
                                <label htmlFor="so-auth-email">Email Address</label>
                                <input
                                    id="so-auth-email"
                                    type="email"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="you@example.com"
                                />
                            </div>

                            {mode !== 'reset' && (
                                <div className="form-group">
                                    <label htmlFor="so-auth-password">Password</label>
                                    <div className="so-password-wrap">
                                        <input
                                            id="so-auth-password"
                                            type={showPassword ? 'text' : 'password'}
                                            autoComplete="current-password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            placeholder="Enter your password"
                                        />
                                        <button
                                            type="button"
                                            className="so-password-toggle"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        >
                                            {showPassword ? 'Hide' : 'Show'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {error && (
                                <p className="form-error" role="alert">
                                    {error}
                                </p>
                            )}
                            {notice && (
                                <div className="so-success-banner" role="status">
                                    {notice}
                                </div>
                            )}

                            <button type="submit" className="form-submit-btn" disabled={submitting}>
                                {submitting
                                    ? 'Please wait...'
                                    : mode === 'login'
                                      ? 'Sign In'
                                      : 'Send Reset Link'}
                            </button>
                            <p className="so-field-hint so-auth-invite-note">
                                Need an account?{' '}
                                <a href="#enquiry-form-section">Request access via the Enquiry Form</a>.
                            </p>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}
