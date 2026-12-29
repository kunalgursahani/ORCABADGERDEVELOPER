'use client';

import { useState, useEffect } from 'react';

export default function SharedOwnershipCalculator() {
    const [propertyValue, setPropertyValue] = useState(5000000);
    const [partners, setPartners] = useState(2);
    const [investmentPerPerson, setInvestmentPerPerson] = useState(0);
    const [savingsPerPerson, setSavingsPerPerson] = useState(0);

    useEffect(() => {
        const perPerson = propertyValue / partners;
        const savings = propertyValue - perPerson;
        setInvestmentPerPerson(perPerson);
        setSavingsPerPerson(savings);
    }, [propertyValue, partners]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'decimal',
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="calculator-container">
            <div className="section-title">
                <span>Interactive Tool</span>
                <h2>Shared Ownership Calculator</h2>
                <p>See how much more accessible your dream home becomes when shared.</p>
            </div>

            <div className="calculator-grid">
                <div className="calc-inputs">
                    <div className="input-group">
                        <label>Property Value (<span className="rupee-symbol">₹</span>)</label>
                        <input
                            type="range"
                            min="1000000"
                            max="50000000"
                            step="100000"
                            value={propertyValue}
                            onChange={(e) => setPropertyValue(parseInt(e.target.value))}
                        />
                        <div className="manual-input-wrapper">
                            <span className="currency-symbol rupee-symbol">₹</span>
                            <input
                                type="number"
                                className="manual-value-input"
                                value={propertyValue}
                                onChange={(e) => setPropertyValue(parseInt(e.target.value) || 0)}
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Number of Partners</label>
                        <div className="partner-selector">
                            {[2, 3, 4].map((n) => (
                                <button
                                    key={n}
                                    className={partners === n ? 'active' : ''}
                                    onClick={() => setPartners(n)}
                                >
                                    {n} Partners
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="calc-results">
                    <div className="result-card">
                        <span className="result-label">Your Share (approx.)</span>
                        <div className="result-value">{(100 / partners).toFixed(0)}%</div>
                    </div>

                    <div className="result-card highlight">
                        <span className="result-label">Your Investment</span>
                        <div className="result-value">
                            <span className="rupee-symbol">₹</span>
                            {formatCurrency(investmentPerPerson)}
                        </div>
                    </div>

                    <div className="result-card dark">
                        <span className="result-label">Immediate Savings</span>
                        <div className="result-value">
                            <span className="rupee-symbol">₹</span>
                            {formatCurrency(savingsPerPerson)}
                        </div>
                        <p className="tiny-text">compared to total property cost</p>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .calculator-container {
                    background: white;
                    padding: var(--spacing-lg);
                    border-radius: 2px;
                    border: 1px solid rgba(141, 123, 104, 0.1);
                    margin: var(--spacing-xl) 0;
                    transition: var(--transition-slow);
                }

                [data-theme='dark'] .calculator-container {
                    background: #1a1a1a;
                    border-color: rgba(200, 182, 166, 0.1);
                }

                .calculator-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: var(--spacing-lg);
                    margin-top: var(--spacing-md);
                }

                .input-group {
                    margin-bottom: var(--spacing-md);
                }

                .input-group label {
                    display: block;
                    font-size: 0.8rem;
                    text-transform: uppercase;
                    letter-spacing: 2px;
                    color: var(--color-earth-dark);
                    margin-bottom: 1rem;
                    font-weight: 600;
                }

                input[type='range'] {
                    width: 100%;
                    -webkit-appearance: none;
                    height: 4px;
                    background: var(--color-earth-light);
                    outline: none;
                    border-radius: 2px;
                }

                input[type='range']::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    width: 20px;
                    height: 20px;
                    background: var(--color-earth-dark);
                    border-radius: 50%;
                    cursor: pointer;
                    transition: var(--transition-fast);
                }

                .manual-input-wrapper {
                    display: flex;
                    align-items: center;
                    margin-top: 1.5rem;
                    border-bottom: 2px solid var(--color-earth-light);
                    padding-bottom: 0.5rem;
                    transition: var(--transition-fast);
                }

                .manual-input-wrapper:focus-within {
                    border-color: var(--color-earth-dark);
                }

                .currency-symbol {
                    font-family: var(--font-heading);
                    font-size: 2rem;
                    color: var(--color-earth-dark);
                    margin-right: 0.5rem;
                }

                .manual-value-input {
                    font-family: var(--font-heading);
                    font-size: 2.2rem;
                    border: none;
                    background: transparent;
                    color: var(--color-charcoal);
                    width: 100%;
                    min-width: 0;
                    outline: none;
                    font-weight: 400;
                    appearance: textfield;
                }

                .manual-value-input::-webkit-outer-spin-button,
                .manual-value-input::-webkit-inner-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                }

                .partner-selector {
                    display: flex;
                    gap: 1rem;
                }

                .partner-selector button {
                    flex: 1;
                    min-width: 0;
                    padding: 0.8rem;
                    border: 1px solid var(--color-earth-light);
                    background: transparent;
                    color: var(--color-charcoal);
                    cursor: pointer;
                    font-family: var(--font-body);
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    transition: var(--transition-fast);
                }

                .partner-selector button.active {
                    background: var(--color-charcoal);
                    color: white;
                    border-color: var(--color-charcoal);
                }

                .calc-results {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 1rem;
                }

                .result-card {
                    padding: 1.5rem;
                    border: 1px solid rgba(141, 123, 104, 0.1);
                    border-radius: 1px;
                }

                .result-card.highlight {
                    grid-column: span 2;
                    background: var(--color-off-white);
                }

                .result-card.dark {
                    grid-column: span 2;
                    background: var(--color-charcoal);
                    color: white;
                }

                .result-label {
                    display: block;
                    font-size: 0.65rem;
                    text-transform: uppercase;
                    letter-spacing: 2px;
                    opacity: 0.7;
                    margin-bottom: 0.5rem;
                }

                .result-value {
                    font-family: var(--font-heading);
                    font-size: 2.2rem;
                    line-height: 1;
                }

                .tiny-text {
                    font-size: 0.6rem;
                    opacity: 0.6;
                    margin-top: 0.5rem;
                }

                @media (max-width: 768px) {
                    .calculator-grid {
                        grid-template-columns: 1fr;
                    }
                    .calculator-container {
                        padding: var(--spacing-md);
                    }
                }

                @media (max-width: 480px) {
                    .calculator-container {
                        padding: var(--spacing-sm);
                    }
                    .manual-value-input {
                        font-size: 1.8rem;
                    }
                    .currency-symbol {
                        font-size: 1.8rem;
                    }
                    .partner-selector {
                        gap: 0.5rem;
                    }
                    .partner-selector button {
                        padding: 0.6rem 0.2rem;
                        font-size: 0.65rem;
                        letter-spacing: 0px;
                    }
                    .result-value {
                        font-size: 1.8rem;
                    }
                    .calc-results {
                        grid-template-columns: 1fr;
                    }
                    .result-card.highlight, .result-card.dark {
                        grid-column: span 1;
                    }
                }
            `}</style>
        </div>
    );
}
