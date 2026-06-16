'use client';

import React, { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, ShoppingBag, Truck, MapPin, DollarSign } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AdminOrderDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [status, setStatus] = useState('PENDING');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Fetch Order details
  const { data: orderData, isLoading } = useQuery({
    queryKey: ['adminOrderDetail', orderId],
    queryFn: () => fetch(`/api/admin/orders?id=${orderId}`).then((res) => res.json()),
  });

  React.useEffect(() => {
    if (orderData?.order) {
      setStatus(orderData.order.status || 'PENDING');
    }
  }, [orderData]);

  // Update Status Mutation
  const updateOrderStatusMutation = useMutation({
    mutationFn: (body: { id: string; status: string }) =>
      fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrderDetail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      setSuccessMsg('Fulfillment status updated.');
      setTimeout(() => setSuccessMsg(null), 3000);
    },
  });

  const order = orderData?.order;

  if (isLoading) {
    return <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Retrieving order logistics...</p>;
  }

  if (!order) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--sp-12)' }}>
        <p style={{ color: 'var(--status-error)', fontWeight: 'bold' }}>Customer order not found.</p>
        <Button onClick={() => router.push('/admin/orders')} style={{ marginTop: 'var(--sp-4)' }}>Back to Desk</Button>
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrderStatusMutation.mutate({ id: orderId, status });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div>
        <button
          onClick={() => router.push('/admin/orders')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          <ArrowLeft size={14} /> Back to Desk
        </button>
      </div>

      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Order Fulfillment Detail
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Review line items, adjust delivery parameters, and record shipping codes.
        </p>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--status-success-light)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)' }}>
          ✓ {successMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--sp-8)', alignItems: 'start' }}>
        {/* Logistics Guard Card */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--primary-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Truck size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: 'var(--fs-xs)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
                Fulfillment Status
              </h2>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Current: {order.status}</span>
            </div>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Update Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="PENDING">PENDING</option>
                <option value="PROCESSING">PROCESSING</option>
                <option value="SHIPPED">SHIPPED</option>
                <option value="DELIVERED">DELIVERED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>

            <Button type="submit" isLoading={updateOrderStatusMutation.isPending}>
              <Save size={14} style={{ marginRight: '6px' }} /> Update Logistics
            </Button>
          </form>
        </div>

        {/* Purchase specs detail */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-8)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-6)'
        }}>
          <div>
            <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingBag size={16} /> Purchase Order Reference
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)', fontSize: 'var(--fs-xs)' }}>
              <div>
                <strong>Reference Code:</strong> {order.orderNumber || `ORD-${order._id.substring(18).toUpperCase()}`}
              </div>
              <div>
                <strong>Transaction ID:</strong> {order._id}
              </div>
              <div>
                <strong>Date Initiated:</strong> {new Date(order.createdAt).toLocaleString()}
              </div>
              <div>
                <strong>Payment Ref:</strong> {order.paymentId || 'Pending Ledger'}
              </div>
            </div>
          </div>

          {/* Shipping address info */}
          {order.shippingAddress && (
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-6)' }}>
              <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={16} /> Shipping Logistics Address
              </h3>
              <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                <div><strong>Recipient:</strong> {order.shippingAddress.firstName} {order.shippingAddress.lastName}</div>
                <div><strong>Line 1:</strong> {order.shippingAddress.address1}</div>
                {order.shippingAddress.address2 && <div><strong>Line 2:</strong> {order.shippingAddress.address2}</div>}
                <div><strong>City/Zip:</strong> {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</div>
                <div><strong>Country:</strong> {order.shippingAddress.country || 'US'}</div>
              </div>
            </div>
          )}

          {/* Line items table */}
          {order.items && order.items.length > 0 && (
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-6)' }}>
              <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)' }}>
                Line Items
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
                {order.items.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    style={{
                      padding: 'var(--sp-3)',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'grid',
                      gridTemplateColumns: '2fr 1fr 1fr 1fr',
                      gap: 'var(--sp-2)',
                      fontSize: 'var(--fs-xs)'
                    }}
                  >
                    <div>
                      <strong>Variant SKU:</strong> <code style={{ color: 'var(--primary-color)' }}>{item.variantId?.sku || 'UNKNOWN'}</code>
                    </div>
                    <div>
                      <strong>Unit Price:</strong> ${Number(item.price).toFixed(2)}
                    </div>
                    <div>
                      <strong>Qty:</strong> {item.quantity}
                    </div>
                    <div>
                      <strong>Subtotal:</strong> ${Number(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Financial summary */}
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-6)', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ width: '240px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--fs-xs)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Item Subtotal</span>
                <span>${Number(order.totalPrice || 0).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '8px', fontWeight: 'bold', fontSize: 'var(--fs-sm)' }}>
                <span style={{ color: 'var(--text-primary)' }}>Grand Total</span>
                <span>${Number(order.totalPrice || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
