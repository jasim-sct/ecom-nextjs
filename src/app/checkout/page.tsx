'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ShieldCheck, CreditCard, ChevronRight, Lock, MapPin, Truck, HelpCircle } from 'lucide-react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import { useAppStore, MockOrder } from '@/store/appStore';

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useAppStore((state) => state.cart);
  const addOrder = useAppStore((state) => state.addOrder);
  const clearCart = useAppStore((state) => state.clearCart);

  // States
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [shippingForm, setShippingForm] = useState({
    fullName: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
  });
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'priority'>('standard');
  const [paymentForm, setPaymentForm] = useState({
    cardNumber: '4111 2222 3333 4444',
    expiry: '12/28',
    cvv: '123',
  });
  const [orderConfirmed, setOrderConfirmed] = useState<MockOrder | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState<boolean>(false);

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingCost = deliveryMethod === 'priority' ? 45 : 15;
  const total = subtotal + shippingCost;

  const handleNextStep = () => {
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBackStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    setIsPlacingOrder(true);
    
    try {
      const response = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          shippingAddress: shippingForm,
          billingAddress: shippingForm,
        }),
      });

      const dataResult = await response.json();

      if (response.ok) {
        const dbOrder = dataResult.order;
        const newOrder: MockOrder = {
          id: dbOrder._id,
          orderNumber: dbOrder.orderNumber,
          items: cart.map((i) => ({ name: i.product.name, qty: i.quantity, price: i.product.price, sku: i.product.sku })),
          subtotal,
          discount: 0,
          total,
          status: dbOrder.status || 'PAID',
          placedAt: new Date().toLocaleDateString(),
          shippingAddress: shippingForm,
        };

        addOrder(newOrder);
        setOrderConfirmed(newOrder);
        clearCart();
        setCurrentStep(5);
      } else {
        setCheckoutError(dataResult.error || 'Failed to place order. Please check item stock.');
      }
    } catch (err) {
      setCheckoutError('A server communication error occurred. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (cart.length === 0 && currentStep < 5) {
    return (
      <div style={containerStyle}>
        <Header />
        <div style={{ textAlign: 'center', padding: 'var(--sp-12)' }}>
          <h3>Your cart is empty</h3>
          <Button onClick={() => router.push('/products')} style={{ marginTop: 'var(--sp-4)' }}>Go Shopping</Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <Header />

      <main style={mainContent}>
        {/* STEPPER TRACKER */}
        {currentStep <= 4 && (
          <div style={stepperRow}>
            {[
              { num: 1, name: 'Shipping' },
              { num: 2, name: 'Method' },
              { num: 3, name: 'Billing' },
              { num: 4, name: 'Review' },
            ].map((step) => (
              <div key={step.num} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={currentStep === step.num ? activeStepCircle : currentStep > step.num ? completedStepCircle : stepCircle}>
                  {currentStep > step.num ? <Check size={12} /> : step.num}
                </div>
                <span style={currentStep === step.num ? activeStepLabel : stepLabel}>{step.name}</span>
                {step.num < 4 && <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />}
              </div>
            ))}
          </div>
        )}

        <div style={layoutGrid}>
          {/* STEP VIEW PANEL */}
          <div style={leftPanel}>
            {currentStep === 1 && (
              <div style={stepCard}>
                <h3 style={stepTitle}><MapPin size={18} /> Shipping Destination Address</h3>
                <div style={formWrapper}>
                  <Input 
                    label="Full Recipient Name" 
                    placeholder="John Doe" 
                    value={shippingForm.fullName} 
                    onChange={(e) => setShippingForm({ ...shippingForm, fullName: e.target.value })} 
                    required 
                  />
                  <Input 
                    label="Street Address Line" 
                    placeholder="123 Corporate Sky Blvd" 
                    value={shippingForm.address} 
                    onChange={(e) => setShippingForm({ ...shippingForm, address: e.target.value })} 
                    required 
                  />
                  <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
                    <Input 
                      label="City" 
                      placeholder="Houston" 
                      value={shippingForm.city} 
                      onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })} 
                      required 
                    />
                    <Input 
                      label="State" 
                      placeholder="TX" 
                      value={shippingForm.state} 
                      onChange={(e) => setShippingForm({ ...shippingForm, state: e.target.value })} 
                      required 
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
                    <Input 
                      label="Postal Zip Code" 
                      placeholder="77058" 
                      value={shippingForm.zip} 
                      onChange={(e) => setShippingForm({ ...shippingForm, zip: e.target.value })} 
                      required 
                    />
                    <Input 
                      label="Phone Number" 
                      placeholder="281-555-1029" 
                      value={shippingForm.phone} 
                      onChange={(e) => setShippingForm({ ...shippingForm, phone: e.target.value })} 
                      required 
                    />
                  </div>

                  <Button size="lg" onClick={handleNextStep} disabled={!shippingForm.fullName || !shippingForm.address} style={{ alignSelf: 'flex-start', marginTop: 'var(--sp-2)' }}>
                    Continue to Delivery Method
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div style={stepCard}>
                <h3 style={stepTitle}><Truck size={18} /> Choose Delivery Method</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                  
                  <label style={deliveryOption}>
                    <input 
                      type="radio" 
                      name="delMethod" 
                      checked={deliveryMethod === 'standard'} 
                      onChange={() => setDeliveryMethod('standard')} 
                    />
                    <div style={{ flexGrow: 1 }}>
                      <strong>Standard Air Cargo ($15.00)</strong>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Estimated fulfillment dispatch: 3-5 business days</p>
                    </div>
                  </label>

                  <label style={deliveryOption}>
                    <input 
                      type="radio" 
                      name="delMethod" 
                      checked={deliveryMethod === 'priority'} 
                      onChange={() => setDeliveryMethod('priority')} 
                    />
                    <div style={{ flexGrow: 1 }}>
                      <strong>Priority Space Charter ($45.00)</strong>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Estimated fulfillment dispatch: Next business day telemetry</p>
                    </div>
                  </label>

                  <div style={buttonRow}>
                    <Button variant="secondary" onClick={handleBackStep}>Back</Button>
                    <Button onClick={handleNextStep}>Continue to Payment</Button>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div style={stepCard}>
                <h3 style={stepTitle}><CreditCard size={18} /> Payment & Billing Information</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                  <Input label="Mock Credit Card" value={paymentForm.cardNumber} disabled />
                  <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
                    <Input label="Expiry MM/YY" value={paymentForm.expiry} disabled />
                    <Input label="CVV Code" value={paymentForm.cvv} disabled />
                  </div>

                  <div style={buttonRow}>
                    <Button variant="secondary" onClick={handleBackStep}>Back</Button>
                    <Button onClick={handleNextStep}>Continue to Order Review</Button>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div style={stepCard}>
                <h3 style={stepTitle}><Lock size={18} /> Final Review & Order Placement</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                  
                  {/* Address Summary */}
                  <div style={summaryPreviewBox}>
                    <strong>Shipping To:</strong>
                    <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                      {shippingForm.fullName} <br />
                      {shippingForm.address}, {shippingForm.city}, {shippingForm.state} {shippingForm.zip}
                    </p>
                  </div>

                  {/* Delivery summary */}
                  <div style={summaryPreviewBox}>
                    <strong>Method:</strong>
                    <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                      {deliveryMethod === 'priority' ? 'Priority Space Charter ($45.00)' : 'Standard Air Cargo ($15.00)'}
                    </p>
                  </div>

                  {checkoutError && (
                    <div style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      color: 'var(--status-error)',
                      padding: 'var(--sp-3)',
                      borderRadius: 'var(--radius-xs)',
                      fontSize: 'var(--fs-xs)',
                      fontWeight: 'bold',
                      border: '1px solid var(--status-error)',
                      marginTop: 'var(--sp-2)'
                    }}>
                      {checkoutError}
                    </div>
                  )}

                  <div style={buttonRow}>
                    <Button variant="secondary" onClick={handleBackStep} disabled={isPlacingOrder}>Back</Button>
                    <Button size="lg" onClick={handlePlaceOrder} disabled={isPlacingOrder}>
                      {isPlacingOrder ? 'Processing...' : 'Submit Order Securely'}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* CONFIRMED SCREEN */}
            {currentStep === 5 && orderConfirmed && (
              <div style={successCard}>
                <div style={checkIconBadge}><Check size={36} /></div>
                <h2>Order Confirmed & Settled!</h2>
                <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--sp-4)' }}>
                  Thank you for your order. We have registered your telemetry code:
                </p>
                <div style={telemetryBox}>
                  <strong>{orderConfirmed.orderNumber}</strong>
                </div>

                <div style={{ display: 'flex', gap: 'var(--sp-3)', width: '100%', justifyContent: 'center' }}>
                  <Button onClick={() => router.push('/account')}>View Account Orders</Button>
                  <Button variant="secondary" onClick={() => router.push('/products')}>Back to Catalog</Button>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT ORDER SUMMARY */}
          {currentStep <= 4 && (
            <div style={rightPanel}>
              <div style={orderSummaryCard}>
                <h4 style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 'var(--sp-4)' }}>Items in Order</h4>
                
                <div style={cartItemsList}>
                  {cart.map((item) => (
                    <div key={item.variantId} style={miniItemRow}>
                      <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                        {item.product.name} (x{item.quantity})
                      </span>
                      <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: 'var(--sp-4) 0' }} />

                <div style={pricingSummary}>
                  <div style={priceSummaryRow}><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                  <div style={priceSummaryRow}><span>Shipping Charge</span><span>${shippingCost.toFixed(2)}</span></div>
                  <div style={{ ...priceSummaryRow, fontWeight: 'bold', color: 'var(--text-primary)', fontSize: 'var(--fs-sm)', marginTop: 'var(--sp-2)' }}>
                    <span>Grand Total</span><span>${total.toFixed(2)}</span>
                  </div>
                </div>

                <div style={guaranteeBadge}>
                  <ShieldCheck size={16} />
                  <span>OWASP secure checkout gateway verified</span>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}

// Inline styles
const containerStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
};

const mainContent: React.CSSProperties = {
  flexGrow: 1,
  maxWidth: '1200px',
  margin: '0 auto',
  padding: 'var(--sp-8) var(--sp-6) var(--sp-12) var(--sp-6)',
  width: '100%',
};

const stepperRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 'var(--sp-4)',
  marginBottom: 'var(--sp-8)',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-4)',
};

const stepCircle: React.CSSProperties = {
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  border: '1px solid var(--border-color)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '11px',
  color: 'var(--text-secondary)',
  backgroundColor: '#ffffff',
};

const activeStepCircle: React.CSSProperties = {
  ...stepCircle,
  backgroundColor: 'var(--primary-color)',
  borderColor: 'var(--primary-color)',
  color: '#ffffff',
  fontWeight: 'bold',
};

const completedStepCircle: React.CSSProperties = {
  ...stepCircle,
  backgroundColor: 'rgba(99, 103, 255, 0.08)',
  borderColor: 'var(--primary-color)',
  color: 'var(--primary-color)',
};

const stepLabel: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-muted)',
};

const activeStepLabel: React.CSSProperties = {
  ...stepLabel,
  color: 'var(--text-primary)',
  fontWeight: 'bold',
};

const layoutGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1.8fr 1fr',
  gap: 'var(--sp-8)',
  alignItems: 'flex-start',
};

const leftPanel: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const rightPanel: React.CSSProperties = {
  position: 'sticky',
  top: '120px',
};

const stepCard: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '20px',
  padding: 'var(--sp-8)',
  boxShadow: 'var(--shadow-sm)',
};

const stepTitle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-3)',
  marginBottom: 'var(--sp-6)',
};

const formWrapper: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
};

const buttonRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  marginTop: 'var(--sp-6)',
};

const deliveryOption: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 'var(--sp-3)',
  padding: 'var(--sp-4)',
  border: '1px solid var(--border-color)',
  borderRadius: '12px',
  cursor: 'pointer',
};

const summaryPreviewBox: React.CSSProperties = {
  padding: 'var(--sp-4)',
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '12px',
};

const successCard: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '24px',
  padding: 'var(--sp-12) var(--sp-8)',
  textAlign: 'center',
  boxShadow: 'var(--shadow-lg)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  maxWidth: '560px',
  margin: '0 auto',
};

const checkIconBadge: React.CSSProperties = {
  width: '72px',
  height: '72px',
  borderRadius: '50%',
  backgroundColor: 'var(--status-success-light)',
  color: 'var(--status-success)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 'var(--sp-6)',
};

const telemetryBox: React.CSSProperties = {
  padding: 'var(--sp-4) var(--sp-8)',
  backgroundColor: 'var(--bg-secondary)',
  borderRadius: '12px',
  border: '1px solid var(--border-color)',
  fontSize: 'var(--fs-md)',
  letterSpacing: '0.05em',
  marginBottom: 'var(--sp-8)',
  color: 'var(--text-primary)',
};

const orderSummaryCard: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '20px',
  padding: 'var(--sp-6)',
};

const cartItemsList: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-3)',
};

const miniItemRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
};

const pricingSummary: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
};

const priceSummaryRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
};

const guaranteeBadge: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  fontSize: '10px',
  color: 'var(--text-muted)',
  marginTop: 'var(--sp-6)',
};
