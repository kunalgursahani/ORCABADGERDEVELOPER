'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import Navbar from '@/components/Navbar';
import {
    EnquiryStatus,
    ListingStatus,
    PROPERTY_CATEGORIES,
    PropertyCategory,
    SharedOwnershipEnquiry,
    SharedOwnershipListing,
    SharedOwnershipMemberProfile,
    SharedOwnershipSettings,
    SharedOwnershipSiteVisit,
    SiteVisitStatus
} from '@/data/sharedOwnership';
import { supabase } from '@/lib/supabase';

interface ListingFormState {
    title: string;
    code: string;
    category: PropertyCategory;
    location: string;
    area_label: string;
    price_label: string;
    group_size_label: string;
    share_structure_label: string;
    status: ListingStatus;
    description: string;
    image_url: string;
    gallery_urls: string[];
    amenitiesText: string;
    map_url: string;
    brochure_url: string;
    total_slots: string;
    interested_slots: string;
    is_published: boolean;
}

const EMPTY_FORM: ListingFormState = {
    title: '',
    code: '',
    category: 'plot',
    location: '',
    area_label: '',
    price_label: 'Price on Request',
    group_size_label: '',
    share_structure_label: '',
    status: 'Coming Soon',
    description: '',
    image_url: '',
    gallery_urls: [],
    amenitiesText: '',
    map_url: '',
    brochure_url: '',
    total_slots: '',
    interested_slots: '0',
    is_published: false
};

type AdminSection = 'listings' | 'enquiries' | 'visits' | 'members' | 'settings';
type AdminListingFilter = 'all' | 'published' | 'drafts';

const IMAGES_BUCKET = 'listing-images';
const DOCS_BUCKET = 'listing-documents';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;

const getCategoryLabel = (category: PropertyCategory) =>
    PROPERTY_CATEGORIES.find((c) => c.id === category)?.shortLabel ?? category;

const getStatusClassName = (status: string) => {
    const normalized = status.toLowerCase();
    if (normalized === 'available' || normalized === 'confirmed' || normalized === 'contacted' || normalized === 'completed') {
        return 'status-badge so-status-available';
    }
    if (normalized === 'closed' || normalized === 'cancelled') {
        return 'status-badge so-status-closed';
    }
    return 'status-badge so-status-coming';
};

const formatDbError = (message: string, fallbackTable: string) => {
    const lower = message.toLowerCase();
    if (lower.includes('relation') || lower.includes('could not find the table') || lower.includes('schema cache')) {
        return `Table "${fallbackTable}" is not set up yet. Run supabase/shared_ownership_schema.sql in Supabase Dashboard → SQL Editor.`;
    }
    return message;
};

export default function SharedOwnershipAdminPage() {
    const [user, setUser] = useState<User | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [adminCheckLoading, setAdminCheckLoading] = useState(false);
    const [adminCheckError, setAdminCheckError] = useState<string | null>(null);

    const [activeSection, setActiveSection] = useState<AdminSection>('listings');

    // Login state
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loginLoading, setLoginLoading] = useState(false);
    const [loginError, setLoginError] = useState<string | null>(null);

    // Data state
    const [listings, setListings] = useState<SharedOwnershipListing[]>([]);
    const [enquiries, setEnquiries] = useState<SharedOwnershipEnquiry[]>([]);
    const [visits, setVisits] = useState<SharedOwnershipSiteVisit[]>([]);
    const [members, setMembers] = useState<SharedOwnershipMemberProfile[]>([]);
    const [savedRows, setSavedRows] = useState<{ user_id: string; listing_id: string }[]>([]);
    const [settings, setSettings] = useState<SharedOwnershipSettings>({
        whatsapp_number: '',
        contact_phone: '',
        notification_email: ''
    });

    const [dataLoading, setDataLoading] = useState(false);
    const [dataError, setDataError] = useState<string | null>(null);
    const [filter, setFilter] = useState<AdminListingFilter>('all');

    // Add/Edit listing state
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<ListingFormState>(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [uploadingMain, setUploadingMain] = useState(false);
    const [uploadingGallery, setUploadingGallery] = useState(false);
    const [uploadingPdf, setUploadingPdf] = useState(false);
    const [settingsSaving, setSettingsSaving] = useState(false);

    // Create member state (Admin-only invite/signup)
    const [newMemberName, setNewMemberName] = useState('');
    const [newMemberEmail, setNewMemberEmail] = useState('');
    const [newMemberPhone, setNewMemberPhone] = useState('');
    const [newMemberPassword, setNewMemberPassword] = useState('');
    const [showMemberPassword, setShowMemberPassword] = useState(false);
    const [creatingMember, setCreatingMember] = useState(false);

    const [actionMessage, setActionMessage] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [busyRowId, setBusyRowId] = useState<string | null>(null);

    const formSectionRef = useRef<HTMLDivElement | null>(null);
    const mainFileRef = useRef<HTMLInputElement | null>(null);
    const galleryFileRef = useRef<HTMLInputElement | null>(null);
    const pdfFileRef = useRef<HTMLInputElement | null>(null);

    const fetchAllAdminData = useCallback(async () => {
        setDataLoading(true);
        setDataError(null);

        const [
            listingsRes,
            enquiriesRes,
            visitsRes,
            membersRes,
            savedRes,
            settingsRes
        ] = await Promise.all([
            supabase
                .from('shared_ownership_listings')
                .select(
                    'id, code, title, category, location, area_label, price_label, group_size_label, share_structure_label, status, description, image_url, gallery_urls, amenities, map_url, brochure_url, total_slots, interested_slots, is_published, created_at, updated_at'
                )
                .order('created_at', { ascending: false }),
            supabase
                .from('shared_ownership_enquiries')
                .select('*')
                .order('created_at', { ascending: false }),
            supabase
                .from('shared_ownership_site_visits')
                .select('*')
                .order('created_at', { ascending: false }),
            supabase
                .from('shared_ownership_profiles')
                .select('id, full_name, email, phone, created_at')
                .order('created_at', { ascending: false }),
            supabase
                .from('shared_ownership_saved_listings')
                .select('user_id, listing_id'),
            supabase
                .from('shared_ownership_settings')
                .select('whatsapp_number, contact_phone, notification_email')
                .eq('id', 1)
                .maybeSingle()
        ]);

        const errors: string[] = [];
        if (listingsRes.error) {
            errors.push(formatDbError(listingsRes.error.message, 'shared_ownership_listings'));
            setListings([]);
        } else {
            setListings((listingsRes.data as SharedOwnershipListing[]) ?? []);
        }

        if (!enquiriesRes.error) {
            setEnquiries((enquiriesRes.data as SharedOwnershipEnquiry[]) ?? []);
        } else {
            setEnquiries([]);
        }

        if (!visitsRes.error) {
            setVisits((visitsRes.data as SharedOwnershipSiteVisit[]) ?? []);
        } else {
            setVisits([]);
        }

        if (!membersRes.error) {
            setMembers((membersRes.data as SharedOwnershipMemberProfile[]) ?? []);
        } else {
            setMembers([]);
        }

        if (!savedRes.error) {
            setSavedRows((savedRes.data as { user_id: string; listing_id: string }[]) ?? []);
        } else {
            setSavedRows([]);
        }

        if (!settingsRes.error && settingsRes.data) {
            setSettings({
                whatsapp_number: (settingsRes.data.whatsapp_number as string) || '',
                contact_phone: (settingsRes.data.contact_phone as string) || '',
                notification_email: (settingsRes.data.notification_email as string) || ''
            });
        }

        if (errors.length > 0) setDataError(errors.join(' '));
        setDataLoading(false);
    }, []);

    const verifyAdminAndLoad = useCallback(
        async (currentUser: User) => {
            setAdminCheckLoading(true);
            setAdminCheckError(null);

            const { data, error } = await supabase
                .from('shared_ownership_admins')
                .select('user_id')
                .eq('user_id', currentUser.id)
                .maybeSingle();

            if (error) {
                setIsAdmin(false);
                setAdminCheckError(formatDbError(error.message, 'shared_ownership_admins'));
                setAdminCheckLoading(false);
                return;
            }

            const allowed = Boolean(data);
            setIsAdmin(allowed);
            setAdminCheckLoading(false);

            if (allowed) await fetchAllAdminData();
        },
        [fetchAllAdminData]
    );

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

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (!user) {
            setIsAdmin(false);
            setListings([]);
            setEnquiries([]);
            setVisits([]);
            setMembers([]);
            return;
        }
        void verifyAdminAndLoad(user);
    }, [user, verifyAdminAndLoad]);

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError(null);
        setLoginLoading(true);
        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: loginEmail.trim(),
                password: loginPassword
            });
            if (error) throw error;
            setLoginPassword('');
        } catch (err: unknown) {
            setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
        } finally {
            setLoginLoading(false);
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        setEditingId(null);
        setForm(EMPTY_FORM);
        setActionMessage(null);
        setActionError(null);
    };

    const handleFormChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const target = e.target;
        if (target instanceof HTMLInputElement && target.type === 'checkbox') {
            setForm((prev) => ({ ...prev, [target.name]: target.checked }));
            return;
        }
        setForm((prev) => ({ ...prev, [target.name]: target.value }));
    };

    const uploadImageToBucket = async (file: File): Promise<string> => {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            throw new Error('Only JPG, PNG, or WebP images are supported.');
        }
        if (file.size > MAX_IMAGE_BYTES) {
            throw new Error('Each image must be 5 MB or smaller.');
        }
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const filePath = `listings/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await supabase.storage
            .from(IMAGES_BUCKET)
            .upload(filePath, file, { cacheControl: '3600', upsert: false });
        if (uploadError) throw uploadError;
        return supabase.storage.from(IMAGES_BUCKET).getPublicUrl(filePath).data.publicUrl;
    };

    const handleMainPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setActionError(null);
        setActionMessage(null);
        setUploadingMain(true);
        try {
            const url = await uploadImageToBucket(file);
            setForm((prev) => ({ ...prev, image_url: url }));
            setActionMessage('Main photo uploaded. Click Save to keep changes.');
        } catch (err: unknown) {
            setActionError(err instanceof Error ? err.message : 'Photo upload failed.');
        } finally {
            setUploadingMain(false);
            e.target.value = '';
        }
    };

    const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        if (files.length === 0) return;
        setActionError(null);
        setActionMessage(null);
        setUploadingGallery(true);
        try {
            const uploaded: string[] = [];
            for (const file of files) {
                uploaded.push(await uploadImageToBucket(file));
            }
            setForm((prev) => ({
                ...prev,
                gallery_urls: [...prev.gallery_urls, ...uploaded]
            }));
            setActionMessage(`${uploaded.length} gallery photo(s) uploaded. Click Save to keep.`);
        } catch (err: unknown) {
            setActionError(err instanceof Error ? err.message : 'Gallery upload failed.');
        } finally {
            setUploadingGallery(false);
            e.target.value = '';
        }
    };

    const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setActionError(null);
        setActionMessage(null);
        if (file.type !== 'application/pdf') {
            setActionError('Please choose a PDF file.');
            e.target.value = '';
            return;
        }
        if (file.size > MAX_PDF_BYTES) {
            setActionError('PDF brochure must be 10 MB or smaller.');
            e.target.value = '';
            return;
        }
        setUploadingPdf(true);
        try {
            const filePath = `brochures/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.pdf`;
            const { error: uploadError } = await supabase.storage
                .from(DOCS_BUCKET)
                .upload(filePath, file, { cacheControl: '3600', upsert: false });
            if (uploadError) throw uploadError;
            setForm((prev) => ({ ...prev, brochure_url: filePath }));
            setActionMessage('Brochure PDF uploaded privately (members only). Click Save to keep.');
        } catch (err: unknown) {
            setActionError(err instanceof Error ? err.message : 'PDF upload failed.');
        } finally {
            setUploadingPdf(false);
            e.target.value = '';
        }
    };

    const handleSaveListing = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionError(null);
        setActionMessage(null);
        if (!form.title.trim() || !form.location.trim()) {
            setActionError('Please enter both Title and Location.');
            return;
        }

        const amenities = form.amenitiesText
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);

        const parsedTotalSlots = form.total_slots.trim() ? parseInt(form.total_slots, 10) : null;
        const parsedInterested = parseInt(form.interested_slots || '0', 10) || 0;

        setSaving(true);
        const payload = {
            title: form.title.trim(),
            code: form.code.trim() || null,
            category: form.category,
            location: form.location.trim(),
            area_label: form.area_label.trim() || null,
            price_label: form.price_label.trim() || 'Price on Request',
            group_size_label: form.group_size_label.trim() || null,
            share_structure_label: form.share_structure_label.trim() || null,
            status: form.status,
            description: form.description.trim() || null,
            image_url: form.image_url.trim() || null,
            gallery_urls: form.gallery_urls,
            amenities,
            map_url: form.map_url.trim() || null,
            brochure_url: form.brochure_url.trim() || null,
            total_slots: parsedTotalSlots && parsedTotalSlots > 0 ? parsedTotalSlots : null,
            interested_slots: Math.max(0, parsedInterested),
            is_published: form.is_published
        };

        try {
            if (editingId) {
                const { error } = await supabase
                    .from('shared_ownership_listings')
                    .update(payload)
                    .eq('id', editingId);
                if (error) throw error;
                setActionMessage('Listing updated successfully.');
            } else {
                const { error } = await supabase.from('shared_ownership_listings').insert([payload]);
                if (error) throw error;
                setActionMessage(
                    payload.is_published
                        ? 'New listing created and published for logged-in members!'
                        : 'New listing saved as Draft.'
                );
            }
            setEditingId(null);
            setForm(EMPTY_FORM);
            await fetchAllAdminData();
        } catch (err: unknown) {
            setActionError(
                formatDbError(
                    err instanceof Error ? err.message : 'Unable to save listing.',
                    'shared_ownership_listings'
                )
            );
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (listing: SharedOwnershipListing) => {
        setEditingId(listing.id);
        setForm({
            title: listing.title,
            code: listing.code ?? '',
            category: listing.category,
            location: listing.location,
            area_label: listing.area_label ?? '',
            price_label: listing.price_label ?? 'Price on Request',
            group_size_label: listing.group_size_label ?? '',
            share_structure_label: listing.share_structure_label ?? '',
            status: listing.status,
            description: listing.description ?? '',
            image_url: listing.image_url ?? '',
            gallery_urls: Array.isArray(listing.gallery_urls) ? listing.gallery_urls : [],
            amenitiesText: Array.isArray(listing.amenities) ? listing.amenities.join(', ') : '',
            map_url: listing.map_url ?? '',
            brochure_url: listing.brochure_url ?? '',
            total_slots: listing.total_slots ? String(listing.total_slots) : '',
            interested_slots: String(listing.interested_slots ?? 0),
            is_published: listing.is_published
        });
        setActiveSection('listings');
        setActionError(null);
        setActionMessage(null);
        setConfirmDeleteId(null);
        setTimeout(() => {
            formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
    };

    const handleTogglePublish = async (listing: SharedOwnershipListing) => {
        setBusyRowId(listing.id);
        setActionError(null);
        setActionMessage(null);
        try {
            const { error } = await supabase
                .from('shared_ownership_listings')
                .update({ is_published: !listing.is_published })
                .eq('id', listing.id);
            if (error) throw error;
            setActionMessage(
                !listing.is_published
                    ? `"${listing.title}" is now Published.`
                    : `"${listing.title}" moved to Drafts.`
            );
            await fetchAllAdminData();
        } catch (err: unknown) {
            setActionError(err instanceof Error ? err.message : 'Could not update publish status.');
        } finally {
            setBusyRowId(null);
        }
    };

    const handleDeleteListing = async (listing: SharedOwnershipListing) => {
        setBusyRowId(listing.id);
        setActionError(null);
        setActionMessage(null);
        try {
            const { error } = await supabase
                .from('shared_ownership_listings')
                .delete()
                .eq('id', listing.id);
            if (error) throw error;
            if (editingId === listing.id) {
                setEditingId(null);
                setForm(EMPTY_FORM);
            }
            setConfirmDeleteId(null);
            setActionMessage(`"${listing.title}" deleted.`);
            await fetchAllAdminData();
        } catch (err: unknown) {
            setActionError(err instanceof Error ? err.message : 'Could not delete listing.');
        } finally {
            setBusyRowId(null);
        }
    };

    const handleUpdateEnquiryStatus = async (enquiryId: string, status: EnquiryStatus) => {
        setBusyRowId(enquiryId);
        setActionError(null);
        try {
            const { error } = await supabase
                .from('shared_ownership_enquiries')
                .update({ status })
                .eq('id', enquiryId);
            if (error) throw error;
            setEnquiries((prev) =>
                prev.map((row) => (row.id === enquiryId ? { ...row, status } : row))
            );
            setActionMessage(`Enquiry marked as ${status}.`);
        } catch (err: unknown) {
            setActionError(err instanceof Error ? err.message : 'Failed to update enquiry status.');
        } finally {
            setBusyRowId(null);
        }
    };

    const handleUpdateVisitStatus = async (visitId: string, status: SiteVisitStatus) => {
        setBusyRowId(visitId);
        setActionError(null);
        try {
            const { error } = await supabase
                .from('shared_ownership_site_visits')
                .update({ status })
                .eq('id', visitId);
            if (error) throw error;
            setVisits((prev) =>
                prev.map((row) => (row.id === visitId ? { ...row, status } : row))
            );
            setActionMessage(`Site visit marked as ${status}.`);
        } catch (err: unknown) {
            setActionError(err instanceof Error ? err.message : 'Failed to update site visit.');
        } finally {
            setBusyRowId(null);
        }
    };

    const handleGenerateMemberPassword = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$';
        let generated = '';
        for (let i = 0; i < 12; i += 1) {
            generated += chars[Math.floor(Math.random() * chars.length)];
        }
        setNewMemberPassword(generated);
        setShowMemberPassword(true);
    };

    const handleCreateMember = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionError(null);
        setActionMessage(null);
        setCreatingMember(true);

        try {
            const { data: sessionData } = await supabase.auth.getSession();
            const accessToken = sessionData.session?.access_token;
            if (!accessToken) throw new Error('Your admin session expired. Please sign in again.');

            const res = await fetch('/api/admin/create-member', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`
                },
                body: JSON.stringify({
                    fullName: newMemberName.trim(),
                    email: newMemberEmail.trim(),
                    phone: newMemberPhone.trim(),
                    password: newMemberPassword
                })
            });

            const json = (await res.json()) as { error?: string; user?: { email?: string } };
            if (!res.ok) throw new Error(json.error || 'Could not create member account.');

            setActionMessage(
                `Member account created for ${json.user?.email || newMemberEmail.trim()}. Share their login email & password securely.`
            );
            setNewMemberName('');
            setNewMemberEmail('');
            setNewMemberPhone('');
            setNewMemberPassword('');
            setShowMemberPassword(false);
            await fetchAllAdminData();
        } catch (err: unknown) {
            setActionError(err instanceof Error ? err.message : 'Unable to create member account.');
        } finally {
            setCreatingMember(false);
        }
    };

    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        setSettingsSaving(true);
        setActionError(null);
        setActionMessage(null);
        try {
            const { error } = await supabase
                .from('shared_ownership_settings')
                .upsert({
                    id: 1,
                    whatsapp_number: settings.whatsapp_number.trim(),
                    contact_phone: settings.contact_phone.trim(),
                    notification_email: settings.notification_email.trim()
                });
            if (error) throw error;
            setActionMessage('Contact & WhatsApp settings saved.');
        } catch (err: unknown) {
            setActionError(
                formatDbError(
                    err instanceof Error ? err.message : 'Failed to save settings.',
                    'shared_ownership_settings'
                )
            );
        } finally {
            setSettingsSaving(false);
        }
    };

    const publishedCount = listings.filter((l) => l.is_published).length;
    const draftCount = listings.length - publishedCount;
    const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;
    const pendingVisitsCount = visits.filter((v) => v.status === 'Requested').length;

    const visibleListings = listings.filter((item) => {
        if (filter === 'published') return item.is_published;
        if (filter === 'drafts') return !item.is_published;
        return true;
    });

    return (
        <>
            <Navbar />

            <main className="shared-ownership-page so-admin-page">
                <section className="internal-hero so-admin-hero">
                    <div className="container">
                        <span className="hero-label">Orcabadger Management</span>
                        <h1>Shared Ownership Admin Panel</h1>
                        <p className="philosophy-intro">
                            Manage listings, photos, brochures, enquiries, site visits, members, and contact
                            settings.
                        </p>
                    </div>
                </section>

                <section className="content-section">
                    <div className="container">
                        {authLoading || adminCheckLoading ? (
                            <div className="form-card-wrapper so-portal-loading">
                                Verifying admin access...
                            </div>
                        ) : !user ? (
                            <div className="so-admin-auth-wrap">
                                <div className="form-card-wrapper">
                                    <span className="so-portal-kicker">Admin Sign In</span>
                                    <h2 className="so-admin-card-title">Log in with your admin account</h2>
                                    <form onSubmit={handleSignIn} className="premium-form">
                                        <div className="form-group">
                                            <label htmlFor="admin-email">Email Address</label>
                                            <input
                                                id="admin-email"
                                                type="email"
                                                autoComplete="email"
                                                value={loginEmail}
                                                onChange={(e) => setLoginEmail(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="admin-password">Password</label>
                                            <div className="so-password-wrap">
                                                <input
                                                    id="admin-password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    autoComplete="current-password"
                                                    value={loginPassword}
                                                    onChange={(e) => setLoginPassword(e.target.value)}
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    className="so-password-toggle"
                                                    onClick={() => setShowPassword((prev) => !prev)}
                                                >
                                                    {showPassword ? 'Hide' : 'Show'}
                                                </button>
                                            </div>
                                        </div>
                                        {loginError && (
                                            <p className="form-error" role="alert">
                                                {loginError}
                                            </p>
                                        )}
                                        <button type="submit" className="form-submit-btn" disabled={loginLoading}>
                                            {loginLoading ? 'Signing in...' : 'Sign In to Admin Panel'}
                                        </button>
                                    </form>
                                    <div className="so-admin-back-link">
                                        <Link href="/shared-ownership">← Back to Shared Ownership</Link>
                                    </div>
                                </div>
                            </div>
                        ) : !isAdmin ? (
                            <div className="so-admin-auth-wrap">
                                <div className="form-card-wrapper so-empty-listings">
                                    <span className="so-portal-kicker">Access Restricted</span>
                                    <h2>This account is not an Admin yet</h2>
                                    <p>
                                        Signed in as <strong>{user.email}</strong>.
                                    </p>
                                    {adminCheckError && (
                                        <div className="so-error-banner" role="alert">
                                            {adminCheckError}
                                        </div>
                                    )}
                                    <div className="so-dashboard-actions">
                                        <button
                                            type="button"
                                            className="so-btn-primary"
                                            onClick={() => void verifyAdminAndLoad(user)}
                                        >
                                            Recheck Access
                                        </button>
                                        <button
                                            type="button"
                                            className="so-btn-secondary"
                                            onClick={() => void handleSignOut()}
                                        >
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="so-admin-workspace">
                                <div className="form-card-wrapper so-admin-topbar">
                                    <div>
                                        <span className="so-portal-kicker">Logged in as Admin</span>
                                        <h3>{user.email}</h3>
                                    </div>
                                    <div className="so-admin-top-actions">
                                        <button
                                            type="button"
                                            className="so-refresh-btn"
                                            disabled={dataLoading}
                                            onClick={() => void fetchAllAdminData()}
                                        >
                                            {dataLoading ? 'Refreshing...' : 'Refresh All'}
                                        </button>
                                        <Link href="/shared-ownership#listings" className="so-btn-secondary">
                                            View Live Page
                                        </Link>
                                        <button
                                            type="button"
                                            className="so-btn-secondary"
                                            onClick={() => void handleSignOut()}
                                        >
                                            Sign Out
                                        </button>
                                    </div>
                                </div>

                                <div className="so-admin-stats">
                                    <div className="so-stat-box">
                                        <span className="so-stat-label">Listings</span>
                                        <strong className="so-stat-value">
                                            {publishedCount} / {listings.length}
                                        </strong>
                                    </div>
                                    <div className="so-stat-box">
                                        <span className="so-stat-label">New Enquiries</span>
                                        <strong className="so-stat-value">{newEnquiriesCount}</strong>
                                    </div>
                                    <div className="so-stat-box">
                                        <span className="so-stat-label">Pending Visits</span>
                                        <strong className="so-stat-value">{pendingVisitsCount}</strong>
                                    </div>
                                    <div className="so-stat-box">
                                        <span className="so-stat-label">Members</span>
                                        <strong className="so-stat-value">{members.length}</strong>
                                    </div>
                                </div>

                                <div className="so-portal-tabs so-admin-nav-tabs" role="tablist">
                                    <button
                                        type="button"
                                        className={`so-tab-btn ${activeSection === 'listings' ? 'active' : ''}`}
                                        onClick={() => setActiveSection('listings')}
                                    >
                                        Listings ({listings.length})
                                    </button>
                                    <button
                                        type="button"
                                        className={`so-tab-btn ${activeSection === 'enquiries' ? 'active' : ''}`}
                                        onClick={() => setActiveSection('enquiries')}
                                    >
                                        Enquiries ({enquiries.length})
                                    </button>
                                    <button
                                        type="button"
                                        className={`so-tab-btn ${activeSection === 'visits' ? 'active' : ''}`}
                                        onClick={() => setActiveSection('visits')}
                                    >
                                        Site Visits ({visits.length})
                                    </button>
                                    <button
                                        type="button"
                                        className={`so-tab-btn ${activeSection === 'members' ? 'active' : ''}`}
                                        onClick={() => setActiveSection('members')}
                                    >
                                        Members ({members.length})
                                    </button>
                                    <button
                                        type="button"
                                        className={`so-tab-btn ${activeSection === 'settings' ? 'active' : ''}`}
                                        onClick={() => setActiveSection('settings')}
                                    >
                                        Settings &amp; Alerts
                                    </button>
                                </div>

                                {dataError && (
                                    <div className="so-error-banner" role="alert">
                                        {dataError}
                                    </div>
                                )}
                                {actionMessage && (
                                    <div className="so-success-banner" role="status">
                                        {actionMessage}
                                    </div>
                                )}
                                {actionError && (
                                    <div className="so-error-banner" role="alert">
                                        {actionError}
                                    </div>
                                )}

                                {activeSection === 'listings' && (
                                    <>
                                        <div ref={formSectionRef} className="form-card-wrapper so-admin-form-card">
                                            <div className="so-admin-form-header">
                                                <div>
                                                    <span className="so-portal-kicker">
                                                        {editingId ? 'Editing Listing' : 'Create New Listing'}
                                                    </span>
                                                    <h2>
                                                        {editingId ? 'Update Listing Details' : 'Add a New Listing'}
                                                    </h2>
                                                </div>
                                                {editingId && (
                                                    <button
                                                        type="button"
                                                        className="so-btn-secondary"
                                                        onClick={() => {
                                                            setEditingId(null);
                                                            setForm(EMPTY_FORM);
                                                        }}
                                                    >
                                                        Cancel Edit
                                                    </button>
                                                )}
                                            </div>

                                            <form onSubmit={handleSaveListing} className="premium-form">
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="so-title">Title*</label>
                                                        <input
                                                            id="so-title"
                                                            name="title"
                                                            type="text"
                                                            value={form.title}
                                                            onChange={handleFormChange}
                                                            required
                                                            placeholder="e.g. Serene Villa in Lonavala"
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="so-code">Listing Code</label>
                                                        <input
                                                            id="so-code"
                                                            name="code"
                                                            type="text"
                                                            value={form.code}
                                                            onChange={handleFormChange}
                                                            placeholder="e.g. SO-VILLA-01"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="so-category">Category*</label>
                                                        <select
                                                            id="so-category"
                                                            name="category"
                                                            className="so-select-input"
                                                            value={form.category}
                                                            onChange={handleFormChange}
                                                        >
                                                            <option value="plot">Plot &amp; Land</option>
                                                            <option value="flat">Residential Flat</option>
                                                            <option value="villa">Residential Villa</option>
                                                            <option value="commercial">Commercial Property</option>
                                                        </select>
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="so-status">Status*</label>
                                                        <select
                                                            id="so-status"
                                                            name="status"
                                                            className="so-select-input"
                                                            value={form.status}
                                                            onChange={handleFormChange}
                                                        >
                                                            <option value="Coming Soon">Coming Soon</option>
                                                            <option value="Available">Available</option>
                                                            <option value="Closed">Closed</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="so-location">Location*</label>
                                                        <input
                                                            id="so-location"
                                                            name="location"
                                                            type="text"
                                                            value={form.location}
                                                            onChange={handleFormChange}
                                                            required
                                                            placeholder="e.g. Kharghar, Navi Mumbai"
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="so-area">Area / Size</label>
                                                        <input
                                                            id="so-area"
                                                            name="area_label"
                                                            type="text"
                                                            value={form.area_label}
                                                            onChange={handleFormChange}
                                                            placeholder="e.g. 2,400 sq. ft."
                                                        />
                                                    </div>
                                                </div>

                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="so-price">Price</label>
                                                        <input
                                                            id="so-price"
                                                            name="price_label"
                                                            type="text"
                                                            value={form.price_label}
                                                            onChange={handleFormChange}
                                                            placeholder="Price on Request"
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="so-group">Group Size</label>
                                                        <input
                                                            id="so-group"
                                                            name="group_size_label"
                                                            type="text"
                                                            value={form.group_size_label}
                                                            onChange={handleFormChange}
                                                            placeholder="e.g. 2–4 Co-owners"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="so-share">Share Split</label>
                                                        <input
                                                            id="so-share"
                                                            name="share_structure_label"
                                                            type="text"
                                                            value={form.share_structure_label}
                                                            onChange={handleFormChange}
                                                            placeholder="e.g. Equal 25% shares"
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="so-map">Google Maps Link (Optional)</label>
                                                        <input
                                                            id="so-map"
                                                            name="map_url"
                                                            type="url"
                                                            value={form.map_url}
                                                            onChange={handleFormChange}
                                                            placeholder="https://maps.google.com/..."
                                                        />
                                                    </div>
                                                </div>

                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="so-total-slots">Total Co-Owner Slots (Optional)</label>
                                                        <input
                                                            id="so-total-slots"
                                                            name="total_slots"
                                                            type="number"
                                                            min="1"
                                                            value={form.total_slots}
                                                            onChange={handleFormChange}
                                                            placeholder="e.g. 4"
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="so-interested-slots">Interested Slots (Manual Base)</label>
                                                        <input
                                                            id="so-interested-slots"
                                                            name="interested_slots"
                                                            type="number"
                                                            min="0"
                                                            value={form.interested_slots}
                                                            onChange={handleFormChange}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="form-group">
                                                    <label htmlFor="so-amenities">Amenities (comma separated)</label>
                                                    <input
                                                        id="so-amenities"
                                                        name="amenitiesText"
                                                        type="text"
                                                        value={form.amenitiesText}
                                                        onChange={handleFormChange}
                                                        placeholder="e.g. Gated Community, 24x7 Security, Water Connection, Parking"
                                                    />
                                                </div>

                                                <div className="form-group">
                                                    <label htmlFor="so-desc">Description</label>
                                                    <textarea
                                                        id="so-desc"
                                                        name="description"
                                                        rows={3}
                                                        value={form.description}
                                                        onChange={handleFormChange}
                                                        placeholder="Clear, factual summary..."
                                                    />
                                                </div>

                                                <div className="so-admin-photo-box">
                                                    <div className="form-group">
                                                        <label>Main Cover Photo</label>
                                                        <div className="so-upload-row">
                                                            <input
                                                                ref={mainFileRef}
                                                                type="file"
                                                                accept="image/jpeg,image/png,image/webp"
                                                                onChange={handleMainPhotoUpload}
                                                                style={{ display: 'none' }}
                                                            />
                                                            <button
                                                                type="button"
                                                                className="so-btn-secondary"
                                                                disabled={uploadingMain}
                                                                onClick={() => mainFileRef.current?.click()}
                                                            >
                                                                {uploadingMain ? 'Uploading...' : 'Upload Main Photo'}
                                                            </button>
                                                            <input
                                                                name="image_url"
                                                                type="url"
                                                                value={form.image_url}
                                                                onChange={handleFormChange}
                                                                placeholder="Or paste image URL"
                                                            />
                                                        </div>
                                                    </div>
                                                    {form.image_url && (
                                                        <div className="so-photo-preview-wrap">
                                                            <img src={form.image_url} alt="Main preview" className="so-photo-preview" />
                                                            <button
                                                                type="button"
                                                                className="so-btn-secondary"
                                                                onClick={() => setForm((prev) => ({ ...prev, image_url: '' }))}
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    )}

                                                    <div className="form-group so-mt-1">
                                                        <label>Extra Gallery Photos (Optional)</label>
                                                        <div className="so-upload-row">
                                                            <input
                                                                ref={galleryFileRef}
                                                                type="file"
                                                                multiple
                                                                accept="image/jpeg,image/png,image/webp"
                                                                onChange={handleGalleryUpload}
                                                                style={{ display: 'none' }}
                                                            />
                                                            <button
                                                                type="button"
                                                                className="so-btn-secondary"
                                                                disabled={uploadingGallery}
                                                                onClick={() => galleryFileRef.current?.click()}
                                                            >
                                                                {uploadingGallery ? 'Uploading Gallery...' : 'Upload Gallery Photos'}
                                                            </button>
                                                            <span className="so-field-hint">Select multiple JPG/PNG/WebP images</span>
                                                        </div>
                                                        {form.gallery_urls.length > 0 && (
                                                            <div className="so-gallery-admin-grid">
                                                                {form.gallery_urls.map((url, idx) => (
                                                                    <div key={`${url}-${idx}`} className="so-gallery-admin-item">
                                                                        <img src={url} alt={`Gallery ${idx + 1}`} />
                                                                        <button
                                                                            type="button"
                                                                            className="so-gallery-remove-btn"
                                                                            onClick={() =>
                                                                                setForm((prev) => ({
                                                                                    ...prev,
                                                                                    gallery_urls: prev.gallery_urls.filter(
                                                                                        (_, i) => i !== idx
                                                                                    )
                                                                                }))
                                                                            }
                                                                        >
                                                                            ×
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="form-group so-mt-1">
                                                        <label>Private Brochure / Document PDF (Members Only)</label>
                                                        <div className="so-upload-row">
                                                            <input
                                                                ref={pdfFileRef}
                                                                type="file"
                                                                accept="application/pdf"
                                                                onChange={handlePdfUpload}
                                                                style={{ display: 'none' }}
                                                            />
                                                            <button
                                                                type="button"
                                                                className="so-btn-secondary"
                                                                disabled={uploadingPdf}
                                                                onClick={() => pdfFileRef.current?.click()}
                                                            >
                                                                {uploadingPdf ? 'Uploading PDF...' : 'Upload PDF Brochure'}
                                                            </button>
                                                            <input
                                                                name="brochure_url"
                                                                type="text"
                                                                value={form.brochure_url}
                                                                onChange={handleFormChange}
                                                                placeholder="Storage path or https:// PDF link"
                                                            />
                                                        </div>
                                                        <span className="so-field-hint">
                                                            Uploaded PDFs are stored privately in Supabase (`listing-documents`) — only logged-in users can open them.
                                                        </span>
                                                    </div>
                                                </div>

                                                <label className="so-publish-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        name="is_published"
                                                        checked={form.is_published}
                                                        onChange={handleFormChange}
                                                    />
                                                    <span>
                                                        <strong>Publish right away</strong> — visible to logged-in members
                                                    </span>
                                                </label>

                                                <div className="so-admin-submit-row">
                                                    <button
                                                        type="submit"
                                                        className="form-submit-btn"
                                                        disabled={saving || uploadingMain || uploadingGallery || uploadingPdf}
                                                    >
                                                        {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Listing'}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>

                                        <div className="so-admin-list-section">
                                            <div className="so-listings-toolbar">
                                                <h2>Manage Listings ({visibleListings.length})</h2>
                                                <div className="so-filter-bar">
                                                    <button
                                                        type="button"
                                                        className={`so-filter-btn ${filter === 'all' ? 'active' : ''}`}
                                                        onClick={() => setFilter('all')}
                                                    >
                                                        All ({listings.length})
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`so-filter-btn ${filter === 'published' ? 'active' : ''}`}
                                                        onClick={() => setFilter('published')}
                                                    >
                                                        Published ({publishedCount})
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`so-filter-btn ${filter === 'drafts' ? 'active' : ''}`}
                                                        onClick={() => setFilter('drafts')}
                                                    >
                                                        Drafts ({draftCount})
                                                    </button>
                                                </div>
                                            </div>

                                            {visibleListings.length === 0 ? (
                                                <div className="form-card-wrapper so-empty-listings">
                                                    <p>No listings in this view yet.</p>
                                                </div>
                                            ) : (
                                                <div className="so-admin-list">
                                                    {visibleListings.map((listing) => {
                                                        const isBusy = busyRowId === listing.id;
                                                        const isConfirming = confirmDeleteId === listing.id;
                                                        return (
                                                            <article key={listing.id} className="form-card-wrapper so-admin-row">
                                                                <div className="so-admin-row-media">
                                                                    {listing.image_url ? (
                                                                        <img src={listing.image_url} alt={listing.title} className="so-admin-row-thumb" />
                                                                    ) : (
                                                                        <span className="so-admin-row-placeholder">
                                                                            {getCategoryLabel(listing.category)}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="so-admin-row-info">
                                                                    <div className="so-admin-badges">
                                                                        <span className={`status-badge ${listing.is_published ? 'so-badge-live' : 'so-badge-draft'}`}>
                                                                            {listing.is_published ? 'Published' : 'Draft'}
                                                                        </span>
                                                                        <span className={getStatusClassName(listing.status)}>
                                                                            {listing.status}
                                                                        </span>
                                                                        <span className="so-listing-code">
                                                                            {getCategoryLabel(listing.category)}
                                                                            {listing.code ? ` · ${listing.code}` : ''}
                                                                        </span>
                                                                    </div>
                                                                    <h3>{listing.title}</h3>
                                                                    <p className="so-admin-row-sub">
                                                                        {listing.location} · {listing.price_label || 'Price on Request'}
                                                                        {listing.area_label ? ` · ${listing.area_label}` : ''}
                                                                    </p>
                                                                </div>
                                                                <div className="so-admin-row-actions">
                                                                    <button
                                                                        type="button"
                                                                        className="so-btn-secondary"
                                                                        disabled={isBusy}
                                                                        onClick={() => void handleTogglePublish(listing)}
                                                                    >
                                                                        {listing.is_published ? 'Unpublish' : 'Publish'}
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        className="so-btn-primary"
                                                                        disabled={isBusy}
                                                                        onClick={() => startEdit(listing)}
                                                                    >
                                                                        Edit
                                                                    </button>
                                                                    {isConfirming ? (
                                                                        <>
                                                                            <button
                                                                                type="button"
                                                                                className="so-btn-danger"
                                                                                disabled={isBusy}
                                                                                onClick={() => void handleDeleteListing(listing)}
                                                                            >
                                                                                Confirm
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                className="so-btn-secondary"
                                                                                onClick={() => setConfirmDeleteId(null)}
                                                                            >
                                                                                Cancel
                                                                            </button>
                                                                        </>
                                                                    ) : (
                                                                        <button
                                                                            type="button"
                                                                            className="so-btn-danger-outline"
                                                                            disabled={isBusy}
                                                                            onClick={() => setConfirmDeleteId(listing.id)}
                                                                        >
                                                                            Delete
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </article>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}

                                {activeSection === 'enquiries' && (
                                    <div className="so-admin-list-section">
                                        <h2>Enquiries Inbox ({enquiries.length})</h2>
                                        {enquiries.length === 0 ? (
                                            <div className="form-card-wrapper so-empty-listings">
                                                <p>No enquiries received yet.</p>
                                            </div>
                                        ) : (
                                            <div className="so-admin-list">
                                                {enquiries.map((enq) => (
                                                    <article key={enq.id} className="form-card-wrapper so-admin-inbox-card">
                                                        <div className="so-admin-row-info">
                                                            <div className="so-admin-badges">
                                                                <span className={getStatusClassName(enq.status)}>
                                                                    {enq.status}
                                                                </span>
                                                                <span className="so-listing-code">
                                                                    {enq.property_type} ·{' '}
                                                                    {new Date(enq.created_at).toLocaleDateString('en-IN', {
                                                                        day: '2-digit',
                                                                        month: 'short',
                                                                        year: 'numeric'
                                                                    })}
                                                                </span>
                                                            </div>
                                                            <h3>
                                                                {enq.name}{' '}
                                                                {enq.listing_title && (
                                                                    <span className="so-muted-inline">
                                                                        → {enq.listing_title}
                                                                    </span>
                                                                )}
                                                            </h3>
                                                            <p className="so-admin-row-sub">
                                                                <a href={`mailto:${enq.email}`}>{enq.email}</a> ·{' '}
                                                                <a href={`tel:${enq.phone}`}>{enq.phone}</a>
                                                            </p>
                                                            {enq.message && <p className="so-inbox-msg">{enq.message}</p>}
                                                        </div>
                                                        <div className="so-admin-status-control">
                                                            <label htmlFor={`enq-status-${enq.id}`}>Status</label>
                                                            <select
                                                                id={`enq-status-${enq.id}`}
                                                                className="so-select-input"
                                                                value={enq.status}
                                                                disabled={busyRowId === enq.id}
                                                                onChange={(e) =>
                                                                    void handleUpdateEnquiryStatus(
                                                                        enq.id,
                                                                        e.target.value as EnquiryStatus
                                                                    )
                                                                }
                                                            >
                                                                <option value="New">New</option>
                                                                <option value="Contacted">Contacted</option>
                                                                <option value="Closed">Closed</option>
                                                            </select>
                                                        </div>
                                                    </article>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeSection === 'visits' && (
                                    <div className="so-admin-list-section">
                                        <h2>Site Visit Requests ({visits.length})</h2>
                                        {visits.length === 0 ? (
                                            <div className="form-card-wrapper so-empty-listings">
                                                <p>No site visit requests yet.</p>
                                            </div>
                                        ) : (
                                            <div className="so-admin-list">
                                                {visits.map((visit) => (
                                                    <article key={visit.id} className="form-card-wrapper so-admin-inbox-card">
                                                        <div className="so-admin-row-info">
                                                            <div className="so-admin-badges">
                                                                <span className={getStatusClassName(visit.status)}>
                                                                    {visit.status}
                                                                </span>
                                                                <span className="so-listing-code">
                                                                    {visit.preferred_date} · {visit.preferred_slot}
                                                                </span>
                                                            </div>
                                                            <h3>
                                                                {visit.visitor_name}{' '}
                                                                <span className="so-muted-inline">
                                                                    → {visit.listing_title}
                                                                </span>
                                                            </h3>
                                                            <p className="so-admin-row-sub">
                                                                <a href={`mailto:${visit.visitor_email}`}>
                                                                    {visit.visitor_email}
                                                                </a>{' '}
                                                                ·{' '}
                                                                <a href={`tel:${visit.visitor_phone}`}>
                                                                    {visit.visitor_phone}
                                                                </a>
                                                            </p>
                                                            {visit.notes && <p className="so-inbox-msg">{visit.notes}</p>}
                                                        </div>
                                                        <div className="so-admin-status-control">
                                                            <label htmlFor={`visit-status-${visit.id}`}>Status</label>
                                                            <select
                                                                id={`visit-status-${visit.id}`}
                                                                className="so-select-input"
                                                                value={visit.status}
                                                                disabled={busyRowId === visit.id}
                                                                onChange={(e) =>
                                                                    void handleUpdateVisitStatus(
                                                                        visit.id,
                                                                        e.target.value as SiteVisitStatus
                                                                    )
                                                                }
                                                            >
                                                                <option value="Requested">Requested</option>
                                                                <option value="Confirmed">Confirmed</option>
                                                                <option value="Completed">Completed</option>
                                                                <option value="Cancelled">Cancelled</option>
                                                            </select>
                                                        </div>
                                                    </article>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeSection === 'members' && (
                                    <div className="so-admin-workspace">
                                        <div className="form-card-wrapper so-admin-form-card">
                                            <span className="so-portal-kicker">Admin-Only Signup</span>
                                            <h2>Create a New Member Account</h2>
                                            <p className="so-portal-note">
                                                Public signup is disabled on the Shared Ownership page. Create
                                                verified member accounts here and share the credentials
                                                privately.
                                            </p>

                                            <form onSubmit={handleCreateMember} className="premium-form">
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="member-name">Full Name*</label>
                                                        <input
                                                            id="member-name"
                                                            type="text"
                                                            required
                                                            value={newMemberName}
                                                            onChange={(e) => setNewMemberName(e.target.value)}
                                                            placeholder="Enter member's full name"
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="member-email">Email Address*</label>
                                                        <input
                                                            id="member-email"
                                                            type="email"
                                                            required
                                                            value={newMemberEmail}
                                                            onChange={(e) => setNewMemberEmail(e.target.value)}
                                                            placeholder="member@example.com"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="member-phone">Phone (Optional)</label>
                                                        <input
                                                            id="member-phone"
                                                            type="tel"
                                                            value={newMemberPhone}
                                                            onChange={(e) => setNewMemberPhone(e.target.value)}
                                                            placeholder="+91 XXXXX XXXXX"
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="member-password">Temporary Password*</label>
                                                        <div className="so-password-wrap">
                                                            <input
                                                                id="member-password"
                                                                type={showMemberPassword ? 'text' : 'password'}
                                                                required
                                                                minLength={6}
                                                                value={newMemberPassword}
                                                                onChange={(e) => setNewMemberPassword(e.target.value)}
                                                                placeholder="Minimum 6 characters"
                                                            />
                                                            <button
                                                                type="button"
                                                                className="so-password-toggle"
                                                                onClick={() => setShowMemberPassword((prev) => !prev)}
                                                            >
                                                                {showMemberPassword ? 'Hide' : 'Show'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="so-password-toggle"
                                                                onClick={handleGenerateMemberPassword}
                                                            >
                                                                Generate
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                                <button
                                                    type="submit"
                                                    className="form-submit-btn"
                                                    disabled={creatingMember}
                                                >
                                                    {creatingMember ? 'Creating Account...' : 'Create Member Account'}
                                                </button>
                                            </form>

                                            <div className="so-placeholder-notice so-mt-1">
                                                <strong>One-Time Setup Note:</strong> This uses the server-only{' '}
                                                <code>SUPABASE_SERVICE_ROLE_KEY</code> environment variable in{' '}
                                                <code>.env.local</code> (and Vercel Project Settings) — never
                                                put this key in code. Also turn OFF{' '}
                                                <strong>Allow new users to sign up</strong> in Supabase
                                                Dashboard → Authentication → Sign In / Providers.
                                            </div>
                                        </div>

                                        <div className="so-admin-list-section">
                                            <h2>Registered Members ({members.length})</h2>
                                            {members.length === 0 ? (
                                                <div className="form-card-wrapper so-empty-listings">
                                                    <p>No registered member profiles found yet.</p>
                                                </div>
                                            ) : (
                                                <div className="form-card-wrapper so-compare-scroll">
                                                    <table className="so-compare-table">
                                                        <thead>
                                                            <tr>
                                                                <th>Name</th>
                                                                <th>Email</th>
                                                                <th>Joined</th>
                                                                <th>Saved</th>
                                                                <th>Enquiries</th>
                                                                <th>Visits</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {members.map((member) => {
                                                                const savedCount = savedRows.filter(
                                                                    (s) => s.user_id === member.id
                                                                ).length;
                                                                const enqCount = enquiries.filter(
                                                                    (e) => e.user_id === member.id
                                                                ).length;
                                                                const visitCount = visits.filter(
                                                                    (v) => v.user_id === member.id
                                                                ).length;
                                                                return (
                                                                    <tr key={member.id}>
                                                                        <td>{member.full_name || '—'}</td>
                                                                        <td>{member.email || '—'}</td>
                                                                        <td>
                                                                            {new Date(member.created_at).toLocaleDateString(
                                                                                'en-IN',
                                                                                {
                                                                                    day: '2-digit',
                                                                                    month: 'short',
                                                                                    year: 'numeric'
                                                                                }
                                                                            )}
                                                                        </td>
                                                                        <td>{savedCount}</td>
                                                                        <td>{enqCount}</td>
                                                                        <td>{visitCount}</td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeSection === 'settings' && (
                                    <div className="form-card-wrapper so-admin-form-card">
                                        <span className="so-portal-kicker">Contact &amp; Notifications</span>
                                        <h2>WhatsApp, Call &amp; Email Alerts</h2>
                                        <p className="so-portal-note">
                                            Add your real business numbers below to show WhatsApp and Call
                                            buttons to logged-in members. Leave blank to keep them hidden.
                                        </p>

                                        <form onSubmit={handleSaveSettings} className="premium-form">
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label htmlFor="set-wa">WhatsApp Number (with country code)</label>
                                                    <input
                                                        id="set-wa"
                                                        type="tel"
                                                        value={settings.whatsapp_number}
                                                        onChange={(e) =>
                                                            setSettings((prev) => ({
                                                                ...prev,
                                                                whatsapp_number: e.target.value
                                                            }))
                                                        }
                                                        placeholder="e.g. 9198XXXXXXXX"
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label htmlFor="set-phone">Direct Call Number</label>
                                                    <input
                                                        id="set-phone"
                                                        type="tel"
                                                        value={settings.contact_phone}
                                                        onChange={(e) =>
                                                            setSettings((prev) => ({
                                                                ...prev,
                                                                contact_phone: e.target.value
                                                            }))
                                                        }
                                                        placeholder="e.g. +91 98XXX XXXXX"
                                                    />
                                                </div>
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="set-email">Admin Notification Email (Reference)</label>
                                                <input
                                                    id="set-email"
                                                    type="email"
                                                    value={settings.notification_email}
                                                    onChange={(e) =>
                                                        setSettings((prev) => ({
                                                            ...prev,
                                                            notification_email: e.target.value
                                                        }))
                                                    }
                                                    placeholder="you@domain.com"
                                                />
                                            </div>
                                            <button type="submit" className="form-submit-btn" disabled={settingsSaving}>
                                                {settingsSaving ? 'Saving Settings...' : 'Save Settings'}
                                            </button>
                                        </form>

                                        <div className="so-placeholder-notice so-mt-2">
                                            <strong>Automatic Email Alerts (Feature 9):</strong> To avoid
                                            putting secret email API keys in website code, email alerts run
                                            through the ready-made Edge Function in{' '}
                                            <code>supabase/functions/notify-admin/index.ts</code>. Follow
                                            the 3 steps in <code>supabase/EMAIL_NOTIFICATIONS_SETUP.md</code>{' '}
                                            to activate instant Resend email notifications on every new
                                            enquiry and site visit.
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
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
