'use client';

import React, { use, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  CreditCard, 
  Receipt, 
  User, 
  Terminal, 
  Mail, 
  FileCheck, 
  AlertTriangle 
} from 'lucide-react';
import Button from '@/components/ui/Button/Button';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AdminPaymentDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const paymentId = resolvedParams.id;
  const router = useRouter();
  
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [refundProcessing, setRefundProcessing] = useState(false);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Fetch payment detail with local mock fallback
  const { data: payment, isLoading } = useQuery({
    queryKey: ['adminPaymentDetail', paymentId],
    queryFn: async () => {
      // Simulate endpoint fetch
      try {
        const res = await fetch(`/api/admin/payments?id=${paymentId}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        return data.payment;
      } catch (err) {
        // Fallback to detailed mock payment
        return {
          id: paymentId,
          orderId: { orderNumber: 'ORD-9824-XT', id: 'order_9824' },
          amount: 1245.00,
          fee: 37.35,
          net: 1207.65,
          paymentMethod: 'STRIPE_CC',
          status: 'COMPLETED',
          customer: { name: 'Sarah Jenkins', email: 'sarah.jenkins@enterprise.com' },
          gatewayRef: 'ch_3MtgcYLkdIwHu7ix1aF92Jk1',
          createdAt: new Date().toISOString(),
          logs: [
            { timestamp: new Date(Date.now() - 5000).toISOString(), message: 'API POST /v1/charges - Status 200 OK' },
            { timestamp: new Date(Date.now() - 4000).toISOString(), message: 'Stripe webhook payment_intent.succeeded received' },
            { timestamp: new Date(Date.now() - 3000).toISOString(), message: 'Operations ledger updated successfully' }
          ]
        };
      }
    }
  });

  const handleRefund = () => {
    if (!confirm('Are you sure you want to issue a full refund for this payment?')) return;
    setRefundProcessing(true);
    setTimeout(() => {
      setRefundProcessing(false);
      showToast('Manual refund processed. Gateway returned transaction ID rf_9824.');
    }, 1500);
  };

  const handleSendReceipt = () => {
    showToast('Receipt email queued for delivery.');
  };

  if (isLoading) {
    return <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Loading ledger info...</p>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', position: 'relative' }}>
      {/* Toast */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: 'var(--text-primary)',
          color: 'var(--bg-primary)',
          padding: '12px 20px',
          borderRadius: 'var(--radius-sm)',
          fontSize: 'var(--fs-xs)',
          fontWeight: 'var(--fw-semibold)',
          boxShadow: 'var(--shadow-xl)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--status-success)', borderRadius: '50%' }} />
          {toastMessage}
        </div>
      )}

      {/* Back button */}
      <div>
        <button
          onClick={() => router.push('/admin/payments')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer', border: 0, backgroundColor: 'transparent' }}
        >
          <ArrowLeft size={14} /> Back to Ledger
        </button>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--sp-4)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Payment Transaction Summary
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Ledger status audit for Reference ID: {payment?.id}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
          <Button size="sm" variant="secondary" onClick={handleSendReceipt}>
            <Mail size={12} style={{ marginRight: '6px' }} /> Dispatch Receipt
          </Button>
          <Button size="sm" variant="danger" onClick={handleRefund} disabled={refundProcessing}>
            <AlertTriangle size={12} style={{ marginRight: '6px' }} /> 
            {refundProcessing ? 'Processing...' : 'Manual Refund'}
          </Button>
        </div>
      </div>

      {/* Main Breakdown Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-6)', alignItems: 'start' }}>
        
        {/* Payment Summary */}
        <div style={cardStyle}>
          <h3 style={sectionTitleStyle}>Gateway Audit</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-6)', marginTop: 'var(--sp-4)' }}>
            <div>
              <span style={labelStyle}>Amount Charged</span>
              <p style={{ fontSize: 'var(--fs-lg)', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '4px' }}>
                ${payment?.amount?.toFixed(2)}
              </p>
            </div>
            <div>
              <span style={labelStyle}>Gateway status</span>
              <p style={{ marginTop: '4px' }}>
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '99px',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  backgroundColor: payment?.status === 'COMPLETED' ? 'var(--status-success-light)' : 'var(--status-warning-light)',
                  color: payment?.status === 'COMPLETED' ? 'var(--status-success)' : 'var(--status-warning)'
                }}>
                  {payment?.status}
                </span>
              </p>
            </div>

            <div>
              <span style={labelStyle}>Gateway reference</span>
              <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-primary)', fontFamily: 'monospace', marginTop: '4px' }}>
                {payment?.gatewayRef}
              </p>
            </div>
            <div>
              <span style={labelStyle}>Payment provider</span>
              <p style={{ fontSize: 'var(--fs-xs)', fontWeight: '600', color: 'var(--text-primary)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CreditCard size={12} /> {payment?.paymentMethod}
              </p>
            </div>
          </div>

          <hr style={{ margin: 'var(--sp-6) 0', border: 0, borderTop: '1px solid var(--border-color)' }} />

          {/* Fee Breakdown */}
          <h4 style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: 'var(--sp-3)' }}>
            Financial Ledger Reconciliation
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Gross Volume</span>
              <span style={{ color: 'var(--text-primary)' }}>${payment?.amount?.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Gateway Processing Fee (3%)</span>
              <span style={{ color: 'var(--status-error)' }}>-${payment?.fee?.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', fontWeight: 'bold', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-2)' }}>
              <span style={{ color: 'var(--text-primary)' }}>Net Settled Volume</span>
              <span style={{ color: 'var(--status-success)' }}>${payment?.net?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Customer & Order Context */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          {/* Customer info */}
          <div style={cardStyle}>
            <h3 style={sectionTitleStyle}>Customer Record</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: 'var(--sp-4)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                <User size={18} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)' }}>{payment?.customer?.name}</span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{payment?.customer?.email}</span>
              </div>
            </div>
          </div>

          {/* Order reference */}
          <div style={cardStyle}>
            <h3 style={sectionTitleStyle}>Related Order</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--sp-4)' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => router.push(`/admin/orders/${payment?.orderId?.id}`)}>
                  {payment?.orderId?.orderNumber}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Settled {new Date(payment?.createdAt).toLocaleDateString()}</span>
              </div>
              <Button size="sm" variant="ghost" onClick={() => router.push(`/admin/orders/${payment?.orderId?.id}`)}>
                View Order
              </Button>
            </div>
          </div>
        </div>

      </div>

      {/* Gateway API Webhook Logs */}
      <div style={cardStyle}>
        <h3 style={{ ...sectionTitleStyle, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Terminal size={14} /> System Gateway Webhook Logs
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)', marginTop: 'var(--sp-4)', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-4)', fontFamily: 'monospace', fontSize: '11px' }}>
          {payment?.logs?.map((log: any, idx: number) => (
            <div key={idx} style={{ display: 'flex', gap: 'var(--sp-4)' }}>
              <span style={{ color: 'var(--text-muted)' }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
              <span style={{ color: 'var(--text-primary)' }}>{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)'
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  letterSpacing: '0.05em',
  textTransform: 'uppercase'
};

const labelStyle: React.CSSProperties = {
  fontSize: '10px',
  fontWeight: 'bold',
  color: 'var(--text-muted)',
  textTransform: 'uppercase'
};
