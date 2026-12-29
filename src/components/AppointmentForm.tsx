'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function AppointmentForm() {
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        fullName: '',
        mobile: '',
        email: '',
        residence: '',
        investmentCapacity: '',
        investmentType: [] as string[],
        timeline: '',
        investorType: ''
    });

    useEffect(() => {
        if (submitted) {
            const timer = setTimeout(() => {
                setSubmitted(false);
            }, 10000); // 10 seconds
            return () => clearTimeout(timer);
        }
    }, [submitted]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target as HTMLInputElement;

        if (type === 'checkbox') {
            const checkbox = e.target as HTMLInputElement;
            setFormData(prev => ({
                ...prev,
                investmentType: checkbox.checked
                    ? [...prev.investmentType, value]
                    : prev.investmentType.filter(t => t !== value)
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Custom validation for checkboxes
        if (formData.investmentType.length === 0) {
            setError('Please select at least one preferred investment type.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Map data to snake_case column names for the new table
            const submissionData = {
                full_name: formData.fullName,
                mobile: formData.mobile,
                email: formData.email,
                residence: formData.residence,
                investment_capacity: formData.investmentCapacity,
                investment_type: formData.investmentType, // Array of strings
                timeline: formData.timeline,
                investor_type: formData.investorType
            };

            const { error: submitError } = await supabase
                .from('signature_appointments')
                .insert([submissionData]);

            if (submitError) throw submitError;

            setSubmitted(true);
            setFormData({
                fullName: '',
                mobile: '',
                email: '',
                residence: '',
                investmentCapacity: '',
                investmentType: [],
                timeline: '',
                investorType: ''
            });
        } catch (err: any) {
            console.error('Error submitting appointment:', err);
            setError(err.message || 'Something went wrong. Please try again.');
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
                <h3>Appointment Requested</h3>
                <p>Your details have been received. Our Signature Desk representative will contact you shortly to schedule your private consultation.</p>
                <button onClick={() => setSubmitted(false)} className="btn-retry">Back to form</button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="premium-form appointment-form">
            <div className="form-group">
                <label htmlFor="fullName">Full Name*</label>
                <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                />
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="mobile">Mobile Number*</label>
                    <input
                        type="tel"
                        id="mobile"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        required
                        placeholder="+91 XXXXX XXXXX"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="email">Email Address*</label>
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
            </div>

            <div className="form-group">
                <label htmlFor="residence">City / Country of Residence</label>
                <input
                    type="text"
                    id="residence"
                    name="residence"
                    value={formData.residence}
                    onChange={handleChange}
                    placeholder="e.g. Mumbai, India"
                />
            </div>

            <div className="form-group">
                <label htmlFor="investmentCapacity">Investment Capacity*</label>
                <select
                    id="investmentCapacity"
                    name="investmentCapacity"
                    value={formData.investmentCapacity}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select Capacity</option>
                    <option value="₹10 Crore – ₹25 Crore">₹10 Crore – ₹25 Crore</option>
                    <option value="₹25 Crore – ₹50 Crore">₹25 Crore – ₹50 Crore</option>
                    <option value="₹50 Crore – ₹75 Crore">₹50 Crore – ₹75 Crore</option>
                    <option value="₹75 Crore – ₹100 Crore">₹75 Crore – ₹100 Crore</option>
                    <option value="₹100 Crore+">₹100 Crore+</option>
                </select>
            </div>

            <div className="form-section-divider"></div>

            <div className="form-group">
                <label>Preferred Investment Type*</label>
                <div className="checkbox-grid">
                    {[
                        'Land acquisition & development',
                        'Plotting / layout projects',
                        'Joint land development',
                        'Open to curated opportunities'
                    ].map((type) => (
                        <label key={type} className="checkbox-item">
                            <input
                                type="checkbox"
                                name="investmentType"
                                value={type}
                                checked={formData.investmentType.includes(type)}
                                onChange={handleChange}
                            />
                            <span>{type}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div className="form-section-divider"></div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="timeline">Investment Timeline*</label>
                    <select
                        id="timeline"
                        name="timeline"
                        value={formData.timeline}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Timeline</option>
                        <option value="Immediate (0–3 months)">Immediate (0–3 months)</option>
                        <option value="3–6 months">3–6 months</option>
                        <option value="6–12 months">6–12 months</option>
                        <option value="Exploring opportunities">Exploring opportunities</option>
                    </select>
                </div>
                <div className="form-group">
                    <label htmlFor="investorType">Are you*</label>
                    <select
                        id="investorType"
                        name="investorType"
                        value={formData.investorType}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Category</option>
                        <option value="Individual Investor">Individual Investor</option>
                        <option value="Family Office">Family Office</option>
                        <option value="Company">Company</option>
                        <option value="NRI Investor">NRI Investor</option>
                    </select>
                </div>
            </div>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="form-submit-btn" disabled={loading}>
                {loading ? 'Processing...' : 'Book Appointment'}
            </button>

            <style jsx>{`
                .appointment-form {
                    max-width: 100%;
                }
                .form-section-divider {
                    height: 1px;
                    background: rgba(141, 123, 104, 0.1);
                    margin: 1rem 0;
                }
                .checkbox-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                    margin-top: 0.5rem;
                }
                .checkbox-item {
                    display: flex;
                    align-items: center;
                    gap: 0.8rem;
                    cursor: pointer;
                    font-size: 0.95rem;
                    color: var(--color-charcoal-light);
                }
                .checkbox-item input {
                    width: 18px;
                    height: 18px;
                    cursor: pointer;
                    accent-color: #D4AF37;
                }
                select, option {
                    padding: 1rem;
                    background: var(--color-off-white);
                    border: 1px solid rgba(141, 123, 104, 0.2);
                    border-radius: 2px;
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
                    font-size: 1rem;
                    transition: var(--transition-fast);
                    cursor: pointer;
                    appearance: none;
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8' fill='none'%3E%3Cpath d='M1 1L6 6L11 1' stroke='%238D7B68' stroke-width='2'/%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-position: right 1rem center;
                }
                [data-theme='dark'] select {
                    background-color: #1a1a1a;
                    border-color: rgba(255, 255, 255, 0.1);
                    color: white;
                }
                @media (max-width: 600px) {
                    .checkbox-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </form>
    );
}
