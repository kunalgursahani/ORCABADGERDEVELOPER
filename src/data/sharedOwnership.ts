export type PropertyCategory = 'plot' | 'flat' | 'villa' | 'commercial';
export type ListingStatus = 'Available' | 'Coming Soon' | 'Closed';
export type EnquiryStatus = 'New' | 'Contacted' | 'Closed';
export type SiteVisitStatus = 'Requested' | 'Confirmed' | 'Completed' | 'Cancelled';

export const SITE_VISIT_SLOTS = [
    'Morning (10am–1pm)',
    'Afternoon (1pm–4pm)',
    'Evening (4pm–7pm)'
] as const;

export type SiteVisitSlot = (typeof SITE_VISIT_SLOTS)[number];

export interface PropertyCategoryInfo {
    id: PropertyCategory;
    label: string;
    shortLabel: string;
    summary: string;
    highlights: string[];
}

export interface SharedOwnershipListing {
    id: string;
    code: string | null;
    title: string;
    category: PropertyCategory;
    location: string;
    area_label: string | null;
    price_label: string | null;
    group_size_label: string | null;
    share_structure_label: string | null;
    status: ListingStatus;
    description: string | null;
    image_url: string | null;
    gallery_urls?: string[] | null;
    amenities?: string[] | null;
    map_url?: string | null;
    brochure_url?: string | null;
    total_slots?: number | null;
    interested_slots?: number | null;
    is_published: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface SharedOwnershipEnquiry {
    id: string;
    user_id: string | null;
    listing_id: string | null;
    listing_title: string | null;
    name: string;
    email: string;
    phone: string;
    property_type: string;
    message: string | null;
    status: EnquiryStatus;
    admin_note: string | null;
    created_at: string;
    updated_at?: string;
}

export interface SharedOwnershipSiteVisit {
    id: string;
    user_id: string;
    listing_id: string;
    listing_title: string;
    visitor_name: string;
    visitor_email: string;
    visitor_phone: string;
    preferred_date: string;
    preferred_slot: SiteVisitSlot;
    notes: string | null;
    status: SiteVisitStatus;
    admin_note: string | null;
    created_at: string;
}

export interface SharedOwnershipMemberProfile {
    id: string;
    full_name: string | null;
    email: string | null;
    phone: string | null;
    created_at: string;
}

export interface SharedOwnershipSettings {
    whatsapp_number: string;
    contact_phone: string;
    notification_email: string;
}

export interface FAQItem {
    question: string;
    answer: string;
}

export const getListingGallery = (listing: SharedOwnershipListing): string[] => {
    const urls: string[] = [];
    if (listing.image_url?.trim()) urls.push(listing.image_url.trim());
    if (Array.isArray(listing.gallery_urls)) {
        for (const item of listing.gallery_urls) {
            const trimmed = item?.trim();
            if (trimmed && !urls.includes(trimmed)) {
                urls.push(trimmed);
            }
        }
    }
    return urls;
};

export const formatWhatsAppHref = (rawNumber: string, text: string): string | null => {
    const digits = rawNumber.replace(/\D/g, '');
    if (digits.length < 8) return null;
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};

export const formatTelHref = (rawNumber: string): string | null => {
    const cleaned = rawNumber.replace(/[^\d+]/g, '');
    if (cleaned.replace(/\D/g, '').length < 8) return null;
    return `tel:${cleaned}`;
};

export const getCategoryLabel = (category: PropertyCategory): string =>
    PROPERTY_CATEGORIES.find((c) => c.id === category)?.shortLabel ?? category;

export const getInterestProgress = (
    listing: SharedOwnershipListing,
    enquiryCount = 0
): { current: number; total: number | null; percent: number } => {
    const total = listing.total_slots && listing.total_slots > 0 ? listing.total_slots : null;
    const base = typeof listing.interested_slots === 'number' ? listing.interested_slots : 0;
    const current = Math.max(base, enquiryCount);
    const percent = total ? Math.min(100, Math.round((current / total) * 100)) : 0;
    return { current, total, percent };
};

export const PROPERTY_CATEGORIES: PropertyCategoryInfo[] = [
    {
        id: 'plot',
        label: 'Plots & Land',
        shortLabel: 'Plot',
        summary:
            'Co-own vetted land parcels and plotted layouts with clearly documented boundaries, title checks, and exit terms.',
        highlights: [
            'Joint purchase with documented ownership shares',
            'Title verification & due diligence guidance',
            'Clear development or resale agreement rules'
        ]
    },
    {
        id: 'flat',
        label: 'Residential Flats',
        shortLabel: 'Flat',
        summary:
            'Share ownership of urban or suburban apartments with structured rules for usage, maintenance, and future buyouts.',
        highlights: [
            'Co-ownership ratios defined in legal documentation',
            'Maintenance and expense-sharing clarity',
            'Structured transfer and exit options'
        ]
    },
    {
        id: 'villa',
        label: 'Residential Villas',
        shortLabel: 'Villa',
        summary:
            'Collaborate with family, friends, or verified co-buyers to own independent homes and peaceful retreat villas.',
        highlights: [
            'Scheduled usage or long-term occupancy frameworks',
            'Shared upkeep and caretaker coordination guidelines',
            'Clear resale and right-of-first-refusal clauses'
        ]
    },
    {
        id: 'commercial',
        label: 'Commercial Properties',
        shortLabel: 'Commercial',
        summary:
            'Pool resources with co-owners for offices, retail spaces, or commercial premises without guaranteeing returns.',
        highlights: [
            'Defined shareholding and decision-making framework',
            'Transparent allocation of costs and statutory duties',
            'No guaranteed rental income or assured returns'
        ]
    }
];

export const SHARED_OWNERSHIP_FAQS: FAQItem[] = [
    {
        question: 'What is Shared Ownership with Orcabadger?',
        answer:
            'Shared Ownership is a structured model where two or more individuals collaboratively own a single property—such as a plot, flat, villa, or commercial space—under clearly written legal agreements that define each person’s share, responsibilities, usage terms, and exit process.'
    },
    {
        question: 'Which types of properties can be co-owned?',
        answer:
            'Our Shared Ownership enquiry program covers four asset categories: Plots & Land, Residential Flats, Residential Villas, and Commercial Properties. Live availability depends on published opportunities visible to signed-in members.'
    },
    {
        question: 'Are the listings visible without logging in?',
        answer:
            'No. Shared Ownership listings and brochure PDFs are protected and only visible after you sign in to a free member account. Both the website and database rules keep listings hidden from logged-out visitors.'
    },
    {
        question: 'Do I need an account to browse or send an enquiry?',
        answer:
            'You can read the overview, property categories, how it works, FAQs, and submit a general enquiry without logging in. Member accounts are invite-only and created by the Orcabadger admin — once your account is ready, sign in to view listings, compare options, request site visits, download brochures, and track your enquiries across devices.'
    },
    {
        question: 'Is any money or online payment collected on this website?',
        answer:
            'No. This website does not accept payments, deposits, token amounts, or bookings of any kind. Any future transaction happens solely offline after independent due diligence and formal legal documentation.'
    },
    {
        question: 'Are financial returns or appreciation guaranteed?',
        answer:
            'No. Real estate—whether a plot, flat, villa, or commercial property—is subject to market, legal, and regulatory risks. We do not guarantee rental yields, appreciation, or investment returns.'
    },
    {
        question: 'What happens after I submit an enquiry or site visit request?',
        answer:
            'Our team receives your request, updates its status inside your Member Portal (New / Contacted / Closed or Requested / Confirmed), and contacts you directly. Submitting a request creates no obligation.'
    }
];
