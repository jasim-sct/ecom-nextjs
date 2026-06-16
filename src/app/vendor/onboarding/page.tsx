'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Check, ArrowLeft, ArrowRight, Save, User, ShieldCheck, FileText, Globe, Palette, CreditCard, Truck, PlusCircle, Eye, Rocket } from 'lucide-react';

interface OnboardingStep {
  label: string;
  icon: React.ReactNode;
}

export default function VendorOnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [savedData, setSavedData] = useState<Record<string, any>>({});
  const [onboardingForm, setOnboardingForm] = useState({
    email: '',
    businessName: '',
    vatNumber: '',
    storeSlug: '',
    themeColor: '#2563EB',
    bankAccount: '',
    defaultCarrier: 'FedEx Cargo',
    firstProductTitle: '',
    firstProductPrice: '99'
  });

  useEffect(() => {
    const local = localStorage.getItem('vendor_onboarding_draft');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        setOnboardingForm(parsed.form || onboardingForm);
        setCurrentStep(parsed.step || 0);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const steps: OnboardingStep[] = [
    { label: 'Account Creation', icon: <User size={16} /> },
    { label: 'Email Verification', icon: <ShieldCheck size={16} /> },
    { label: 'Business Details', icon: <FileText size={16} /> },
    { label: 'Store Setup', icon: <Globe size={16} /> },
    { label: 'Store Branding', icon: <Palette size={16} /> },
    { label: 'Payment Setup', icon: <CreditCard size={16} /> },
    { label: 'Shipping Setup', icon: <Truck size={16} /> },
    { label: 'First Product', icon: <PlusCircle size={16} /> },
    { label: 'Store Review', icon: <Eye size={16} /> },
    { label: 'Launch', icon: <Rocket size={16} /> }
  ];

  const handleSaveDraft = () => {
    localStorage.setItem('vendor_onboarding_draft', JSON.stringify({ form: onboardingForm, step: currentStep }));
    alert('Onboarding application draft progress saved successfully!');
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleLaunch = async () => {
    try {
      const res = await fetch('/api/vendor/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(onboardingForm)
      });

      if (res.ok) {
        alert('Congratulations! Your merchant store has been created and provisioned successfully!');
        localStorage.removeItem('vendor_onboarding_draft');
        window.location.href = '/vendor/dashboard';
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to provision organization during launch.');
      }
    } catch (error) {
      alert('Network error while launching store.');
    }
  };

  return (
    <div style={{ backgroundColor: '#F9FAFB', color: '#111827', fontFamily: 'var(--font-family, Inter, sans-serif)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <header style={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E5E7EB',
        padding: '0 24px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link href="/vendor" style={{ fontSize: '20px', fontWeight: 800, color: '#2563EB', textDecoration: 'none' }}>
            MerchantPortal
          </Link>
          <span style={{ fontSize: '13px', color: '#6B7280', borderLeft: '1px solid #E5E7EB', paddingLeft: '16px' }}>Onboarding Console</span>
        </div>
        <button onClick={handleSaveDraft} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '8px 16px',
          border: '1px solid #D1D5DB',
          borderRadius: '6px',
          backgroundColor: '#FFFFFF',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer'
        }}>
          <Save size={14} /> Save Progress
        </button>
      </header>

      {/* Main layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', flex: 1, maxWidth: '1200px', margin: '32px auto', width: '100%', gap: '32px', padding: '0 24px' }}>
        
        {/* Left Side Progress Steps Nav */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {steps.map((st, idx) => {
            const isCompleted = idx < currentStep;
            const isActive = idx === currentStep;
            return (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 12px',
                borderRadius: '8px',
                backgroundColor: isActive ? '#EFF6FF' : 'transparent',
                color: isActive ? '#2563EB' : isCompleted ? '#16A34A' : '#6B7280',
                fontSize: '13px',
                fontWeight: isActive ? 700 : 500
              }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: isActive ? '#2563EB' : isCompleted ? '#D1FAE5' : '#E5E7EB',
                  color: isActive ? '#FFFFFF' : isCompleted ? '#16A34A' : '#6B7280',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {isCompleted ? <Check size={12} /> : st.icon}
                </div>
                <span>{st.label}</span>
              </div>
            );
          })}
        </div>

        {/* Right Content Panel */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: '12px',
          padding: '40px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: '480px'
        }}>
          
          {/* Step Contents */}
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: '11px', color: '#2563EB', fontWeight: 700, textTransform: 'uppercase' }}>Step {currentStep + 1} of 10</span>
            <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '8px 0 24px 0' }}>{steps[currentStep].label}</h2>

            {currentStep === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
                <p style={{ color: '#4B5563', fontSize: '14px' }}>Provide your email to generate your primary seller account credentials.</p>
                <input
                  type="email"
                  placeholder="Seller Email Address"
                  value={onboardingForm.email}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, email: e.target.value })}
                  style={inputStyle}
                />
              </div>
            )}

            {currentStep === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <p style={{ color: '#4B5563', fontSize: '14px' }}>We have simulated dispatching a security pin to <strong>{onboardingForm.email || 'your email'}</strong>.</p>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <span style={{ padding: '8px 16px', backgroundColor: '#F0FDF4', color: '#166534', border: '1px solid #BBF7D0', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}>Email Address Verified automatically in Onboarding Demo</span>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
                <p style={{ color: '#4B5563', fontSize: '14px' }}>Provide legal credentials for tax reporting audits.</p>
                <input
                  type="text"
                  placeholder="Legal Business Name"
                  value={onboardingForm.businessName}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, businessName: e.target.value })}
                  style={inputStyle}
                />
                <input
                  type="text"
                  placeholder="VAT/Corporate Tax Number"
                  value={onboardingForm.vatNumber}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, vatNumber: e.target.value })}
                  style={inputStyle}
                />
              </div>
            )}

            {currentStep === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
                <p style={{ color: '#4B5563', fontSize: '14px' }}>Establish your shop subdomain link handle.</p>
                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #D1D5DB', borderRadius: '6px', overflow: 'hidden' }}>
                  <span style={{ padding: '10px 14px', backgroundColor: '#F3F4F6', borderRight: '1px solid #D1D5DB', fontSize: '13px', color: '#6B7280' }}>marketplace.com/store/</span>
                  <input
                    type="text"
                    placeholder="my-cool-store"
                    value={onboardingForm.storeSlug}
                    onChange={(e) => setOnboardingForm({ ...onboardingForm, storeSlug: e.target.value })}
                    style={{ border: 'none', outline: 'none', padding: '10px', fontSize: '14px', flex: 1 }}
                  />
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
                <p style={{ color: '#4B5563', fontSize: '14px' }}>Choose a primary accent branding color for your vendor showcase page.</p>
                <input
                  type="color"
                  value={onboardingForm.themeColor}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, themeColor: e.target.value })}
                  style={{ width: '60px', height: '40px', padding: 0, border: '1px solid #D1D5DB', borderRadius: '4px', cursor: 'pointer' }}
                />
              </div>
            )}

            {currentStep === 5 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
                <p style={{ color: '#4B5563', fontSize: '14px' }}>Submit settlement routing numbers for bank deposits.</p>
                <input
                  type="text"
                  placeholder="Bank Account Number / IBAN"
                  value={onboardingForm.bankAccount}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, bankAccount: e.target.value })}
                  style={inputStyle}
                />
              </div>
            )}

            {currentStep === 6 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
                <p style={{ color: '#4B5563', fontSize: '14px' }}>Establish your main carrier for orders dispatching.</p>
                <select
                  value={onboardingForm.defaultCarrier}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, defaultCarrier: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '14px', backgroundColor: '#FFFFFF' }}
                >
                  <option value="FedEx Cargo">FedEx Cargo Partner</option>
                  <option value="DHL Express">DHL Express Global</option>
                  <option value="UPS ground">UPS Logistics Ground</option>
                </select>
              </div>
            )}

            {currentStep === 7 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
                <p style={{ color: '#4B5563', fontSize: '14px' }}>Add a prototype item listing to pre-populate your storefront.</p>
                <input
                  type="text"
                  placeholder="Item Name (e.g. Quantum Tech Suit v5)"
                  value={onboardingForm.firstProductTitle}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, firstProductTitle: e.target.value })}
                  style={inputStyle}
                />
                <input
                  type="number"
                  placeholder="Pricing Cost ($)"
                  value={onboardingForm.firstProductPrice}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, firstProductPrice: e.target.value })}
                  style={inputStyle}
                />
              </div>
            )}

            {currentStep === 8 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                <p style={{ color: '#4B5563' }}>Confirm store application parameter summary:</p>
                <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '8px', padding: '16px', backgroundColor: '#F9FAFB', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                  <strong>Email:</strong> <span>{onboardingForm.email || 'Not provided'}</span>
                  <strong>Store Name:</strong> <span>{onboardingForm.businessName || 'Not provided'}</span>
                  <strong>Slug:</strong> <span>/store/{onboardingForm.storeSlug || 'Not provided'}</span>
                  <strong>First Product:</strong> <span>{onboardingForm.firstProductTitle || 'None'} (${onboardingForm.firstProductPrice})</span>
                </div>
              </div>
            )}

            {currentStep === 9 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'center', padding: '32px 0' }}>
                <h4 style={{ fontSize: '20px', fontWeight: 800, color: '#16A34A' }}>Setup Finished!</h4>
                <p style={{ color: '#4B5563', fontSize: '14px', maxWidth: '480px', margin: '0 auto' }}>
                  Your store is ready to submit. Click Launch below to request verification approval from platform admins.
                </p>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                border: '1px solid #D1D5DB',
                borderRadius: '6px',
                backgroundColor: '#FFFFFF',
                color: currentStep === 0 ? '#9CA3AF' : '#4B5563',
                fontWeight: 600,
                fontSize: '13px',
                cursor: currentStep === 0 ? 'default' : 'pointer'
              }}
            >
              <ArrowLeft size={14} /> Back Step
            </button>

            {currentStep === steps.length - 1 ? (
              <button
                onClick={handleLaunch}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 20px',
                  border: 'none',
                  borderRadius: '6px',
                  backgroundColor: '#16A34A',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Launch Store <Rocket size={14} />
              </button>
            ) : (
              <button
                onClick={handleNext}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 20px',
                  border: 'none',
                  borderRadius: '6px',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Next Step <ArrowRight size={14} />
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '14px',
  outline: 'none',
  backgroundColor: '#FFFFFF'
};
