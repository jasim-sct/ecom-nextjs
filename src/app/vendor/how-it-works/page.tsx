'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { UserPlus, ShieldCheck, Store, PlusCircle, Globe, ShoppingBag, Ship, Landmark } from 'lucide-react';

interface JourneyStep {
  title: string;
  icon: React.ReactNode;
  subtitle: string;
  details: string;
  actionText: string;
  actionLink: string;
}

export default function VendorHowItWorksPage() {
  const [activeStep, setActiveStep] = useState(0);

  const steps: JourneyStep[] = [
    {
      title: 'Create Vendor Account',
      icon: <UserPlus size={20} />,
      subtitle: 'Step 1: Sign up and register business details.',
      details: 'Start by providing your business registration name, email credentials, and login passwords. You will get immediate sandbox access.',
      actionText: 'Register Now',
      actionLink: '/vendor/onboarding'
    },
    {
      title: 'Complete Verification',
      icon: <ShieldCheck size={20} />,
      subtitle: 'Step 2: Security compliance verification.',
      details: 'Our administration team audits company VAT numbers and contact details to ensure platform credibility and buyer trust.',
      actionText: 'Check Requirements',
      actionLink: '/vendor/help'
    },
    {
      title: 'Create Store',
      icon: <Store size={20} />,
      subtitle: 'Step 3: Customize profile layout.',
      details: 'Establish support contact coordinates, upload high-resolution store logos, banners, and draft policy terms.',
      actionText: 'Configure Store Profile',
      actionLink: '/vendor/onboarding'
    },
    {
      title: 'Add Products',
      icon: <PlusCircle size={20} />,
      subtitle: 'Step 4: Load inventories.',
      details: 'Input description catalogs, set pricing models, insert stock thresholds, and upload primary asset pictures.',
      actionText: 'View Product Features',
      actionLink: '/vendor/features'
    },
    {
      title: 'Publish Products',
      icon: <Globe size={20} />,
      subtitle: 'Step 5: Go live.',
      details: 'Publish verified items onto the active buyer storefront, syncing them with global marketplace search indices.',
      actionText: 'Start Onboarding',
      actionLink: '/vendor/onboarding'
    },
    {
      title: 'Receive Orders',
      icon: <ShoppingBag size={20} />,
      subtitle: 'Step 6: Customer checkouts.',
      details: 'Buyers checkout items secure using credit card/digital wallets, dispatching real-time notifications to your merchant console.',
      actionText: 'Read Order Support',
      actionLink: '/vendor/help'
    },
    {
      title: 'Ship Orders',
      icon: <Ship size={20} />,
      subtitle: 'Step 7: Package fulfillment.',
      details: 'Pick items, pack packages, print courier labels (DHL, FedEx, UPS), and upload tracking IDs to clear items for payout.',
      actionText: 'Learn Logistics Support',
      actionLink: '/vendor/resources'
    },
    {
      title: 'Receive Payments',
      icon: <Landmark size={20} />,
      subtitle: 'Step 8: Direct settlements.',
      details: 'Funds from delivered packages clear within the next weekly cycle, transferring funds directly to your bank account.',
      actionText: 'View Pricing structure',
      actionLink: '/vendor/pricing'
    }
  ];

  return (
    <div style={{ backgroundColor: '#FFFFFF', color: '#111827', fontFamily: 'var(--font-family, Inter, sans-serif)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <Link href="/vendor" style={{ fontSize: '20px', fontWeight: 800, color: '#2563EB', textDecoration: 'none' }}>
            MerchantPortal
          </Link>
          <nav style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <Link href="/vendor/features" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Features</Link>
            <Link href="/vendor/how-it-works" style={{ fontSize: '14px', fontWeight: 600, color: '#2563EB', textDecoration: 'none' }}>How It Works</Link>
            <Link href="/vendor/pricing" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Pricing</Link>
            <Link href="/vendor/resources" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Resources</Link>
            <Link href="/vendor/announcements" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Announcements</Link>
            <Link href="/vendor/help" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Help Center</Link>
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link href="/vendor/login" style={{ fontSize: '14px', fontWeight: 600, color: '#4B5563', textDecoration: 'none' }}>Sign In</Link>
          <Link href="/vendor/onboarding" style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', backgroundColor: '#2563EB', padding: '8px 18px', borderRadius: '6px', textDecoration: 'none' }}>
            Become a Vendor
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ padding: '80px 24px', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Simple Journey</span>
          <h1 style={{ fontSize: '42px', fontWeight: 800, color: '#111827', margin: '8px 0 16px 0', letterSpacing: '-0.03em' }}>Merchant Journey Timeline</h1>
          <p style={{ fontSize: '16px', color: '#4B5563', maxWidth: '600px', margin: '0 auto', lineHeight: 1.6 }}>
            Click on any milestone below to see in-depth instructions, required paperwork, and system setup help.
          </p>
        </div>

        {/* Interactive Timeline Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '48px', alignItems: 'start' }}>
          
          {/* Steps list selectors */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderLeft: '2px solid #E5E7EB', paddingLeft: '16px' }}>
            {steps.map((st, idx) => {
              const active = idx === activeStep;
              return (
                <button
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: active ? '#EFF6FF' : 'transparent',
                    color: active ? '#2563EB' : '#4B5563',
                    fontSize: '14px',
                    fontWeight: active ? 700 : 500,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s',
                    marginLeft: '-18px',
                    borderLeft: active ? '3px solid #2563EB' : '3px solid transparent'
                  }}
                >
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: active ? '#2563EB' : '#F3F4F6',
                    color: active ? '#FFFFFF' : '#6B7280',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 'bold'
                  }}>
                    {idx + 1}
                  </div>
                  <span>{st.title}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive display panel */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '16px',
            padding: '40px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {steps[activeStep].icon}
            </div>

            <div>
              <span style={{ fontSize: '13px', color: '#6B7280', fontWeight: 600 }}>{steps[activeStep].subtitle}</span>
              <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '8px 0 16px 0' }}>{steps[activeStep].title}</h3>
              <p style={{ fontSize: '15px', color: '#4B5563', lineHeight: 1.7, margin: 0 }}>
                {steps[activeStep].details}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid #F3F4F6', paddingTop: '24px', marginTop: '12px' }}>
              <Link href={steps[activeStep].actionLink} style={{
                padding: '10px 20px',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: 600,
                borderRadius: '6px',
                textDecoration: 'none'
              }}>
                {steps[activeStep].actionText}
              </Link>
              <Link href="/vendor/onboarding" style={{
                padding: '10px 20px',
                backgroundColor: '#FFFFFF',
                color: '#4B5563',
                fontSize: '14px',
                fontWeight: 600,
                borderRadius: '6px',
                textDecoration: 'none',
                border: '1px solid #D1D5DB'
              }}>
                Start Store Onboarding
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        backgroundColor: '#111827',
        color: '#9CA3AF',
        padding: '32px 24px',
        borderTop: '1px solid #1F2937',
        marginTop: 'auto',
        fontSize: '13px',
        textAlign: 'center'
      }}>
        <span>© 2026 MerchantPortal Inc. All rights reserved.</span>
      </footer>
    </div>
  );
}
