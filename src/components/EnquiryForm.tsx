'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface EnquiryFormProps {
    project?: string;
    defaultName?: string;
    defaultEmail?: string;
    defaultMessage?: string;
    defaultPropertyType?: string;
    showPropertyType?: boolean;
    targetTable?: 'enquiries' | 'shared_ownership_enquiries';
    userId?: string | null;
    listingId?: string | null;
    listingTitle?: string | null;
    onSubmitted?: (details: { project: string; propertyType: string; message: string }) => void;
}

export default function EnquiryForm({
    project = 'Shared Ownership',
    defaultName = '',
    defaultEmail = '',
    defaultMessage = '',
    defaultPropertyType = 'Undecided',
    showPropertyType = false,
    targetTable = 'enquiries',
    userId = null,
    listingId = null,
    listingTitle = null,
    onSubmitted
}: EnquiryFormProps) {
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: defaultName,
        email: defaultEmail,
        phone: '',
        propertyType: defaultPropertyType,
        message: defaultMessage
    });

    useEffect(() => {
        if (defaultName || defaultEmail) {
            setFormData((prev) => ({
                ...prev,
                name: prev.name || defaultName,
                email: prev.email || defaultEmail
            }));
        }
    }, [defaultName, defaultEmail]);

    useEffect(() => {
        if (defaultMessage) {
            setFormData((prev) => ({
                ...prev,
                message: defaultMessage
            }));
        }
    }, [defaultMessage]);

    useEffect(() => {
        if (defaultPropertyType) {
            setFormData((prev) => ({
                ...prev,
                propertyType: defaultPropertyType
            }));
        }
    }, [defaultPropertyType]);

    useEffect(() => {
        if (submitted) {
            const timer = setTimeout(() => {
                setSubmitted(false);
            }, 10000); // 10 seconds
            return () => clearTimeout(timer);
        }
    }, [submitted]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const resolvedProject = showPropertyType
            ? `${project} (${formData.propertyType})`
            : project;

        try {
            if (targetTable === 'shared_ownership_enquiries') {
                const { error } = await supabase.from('shared_ownership_enquiries').insert([
                    {
                        user_id: userId ?? null,
                        listing_id: listingId ?? null,
                        listing_title: listingTitle ?? null,
                        name: formData.name.trim(),
                        email: formData.email.trim(),
                        phone: formData.phone.trim(),
                        property_type: formData.propertyType,
                        message: formData.message.trim() || null
                    }
                ]);
                if (error) throw error;
            } else {
                const { error } = await supabase.from('enquiries').insert([
                    {
                        name: formData.name,
                        email: formData.email,
                        phone: formData.phone,
                        message: formData.message,
                        project: resolvedProject
                    }
                ]);
                if (error) throw error;
            }

            onSubmitted?.({
                project: resolvedProject,
                propertyType: formData.propertyType,
                message: formData.message
            });

            setSubmitted(true);
            setFormData({
                name: defaultName,
                email: defaultEmail,
                phone: '',
                propertyType: defaultPropertyType,
                message: ''
            });
        } catch (err: any) {
            console.error('Error submitting form - Full object:', JSON.stringify(err, null, 2));
            const rawMsg = err?.message || err?.details || '';
            if (
                rawMsg.toLowerCase().includes('relation') ||
                rawMsg.toLowerCase().includes('could not find the table') ||
                rawMsg.toLowerCase().includes('schema cache')
            ) {
                setError(
                    'Enquiries table is not set up in Supabase yet. Run supabase/shared_ownership_schema.sql in Supabase SQL Editor.'
                );
            } else if (err?.message) {
                setError(`Error: ${err.message}`);
            } else if (err?.details) {
                setError(`Error details: ${err.details}`);
            } else {
                setError(
                    'Something went wrong. Please check if the table exists and RLS policies allow insertion.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="form-success">
                <div className="success-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                </div>
                <h3>Thank You!</h3>
                <p>Your enquiry has been received. Our team will get back to you shortly.</p>
                <button
                    onClick={() => setSubmitted(false)}
                    className="btn-retry"
                >
                    Send another enquiry
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="premium-form">
            {listingTitle && (
                <div className="so-notice-banner so-linked-listing-note">
                    Enquiring about: <strong>{listingTitle}</strong>
                </div>
            )}
            <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your name"
                />
            </div>
            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="email@example.com"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        placeholder="+91 XXXXX XXXXX"
                    />
                </div>
            </div>
            {showPropertyType && (
                <div className="form-group">
                    <label htmlFor="propertyType">Property Category</label>
                    <select
                        id="propertyType"
                        name="propertyType"
                        value={formData.propertyType}
                        onChange={handleChange}
                        className="so-select-input"
                    >
                        <option value="Undecided">Undecided / General Enquiry</option>
                        <option value="Plot">Plot &amp; Land</option>
                        <option value="Flat">Residential Flat</option>
                        <option value="Villa">Residential Villa</option>
                        <option value="Commercial">Commercial Property</option>
                    </select>
                </div>
            )}
            <div className="form-group">
                <label htmlFor="message">Message (Optional)</label>
                <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Tell us about your requirements..."
                />
            </div>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="form-submit-btn" disabled={loading}>
                {loading ? 'Sending...' : 'Send Enquiry'}
            </button>
        </form>
    );
}
