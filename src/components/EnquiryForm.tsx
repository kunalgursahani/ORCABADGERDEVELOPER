'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function EnquiryForm({ project = 'Shared Ownership' }: { project?: string }) {
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    });

    useEffect(() => {
        if (submitted) {
            const timer = setTimeout(() => {
                setSubmitted(false);
            }, 10000); // 10 seconds
            return () => clearTimeout(timer);
        }
    }, [submitted]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { error } = await supabase
                .from('enquiries')
                .insert([
                    {
                        ...formData,
                        project: project
                    }
                ]);

            if (error) throw error;

            setSubmitted(true);
            setFormData({ name: '', email: '', phone: '', message: '' });
        } catch (err: any) {
            // Check if error is returned from supabase object directly as `err.message` or `err.details`
            console.error('Error submitting form - Full object:', JSON.stringify(err, null, 2));
            if (err?.message) {
                console.error('Error Message:', err.message);
                setError(`Error: ${err.message}`);
            } else if (err?.details) {
                console.error('Error Details:', err.details);
                setError(`Error details: ${err.details}`);
            } else {
                console.error('Raw Error:', err);
                setError('Something went wrong. Please check if the table exists and RLS policies allow insertion. Check console for details.');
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
