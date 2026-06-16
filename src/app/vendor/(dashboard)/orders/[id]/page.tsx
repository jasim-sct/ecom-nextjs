'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAppStore } from '@/store/appStore';
import { ArrowLeft, CheckCircle, Truck, Package, ShieldCheck } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

export default function VendorOrderDetail() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const orders = useAppStore((state) => state.orders);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const localOrder = orders.find((o) => o.id === id);
    if (localOrder) {
      setOrder(localOrder);
      setLoading(false);
    } else {
      const fetchOrder = async () => {
        try {
          const res = await fetch(`/api/vendor/orders/${id}`);
          if (res.ok) {
            const data = await res.json();
            setOrder(data.order);
          }
        } catch (error) {
          console.error('Error fetching order details:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchOrder();
    }
  }, [id, orders]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '240px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  if (!order) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--sp-12)', fontFamily: 'var(--font-family)' }}>
        <h3>Order Not Found</h3>
        <p style={{ color: 'var(--text-secondary)' }}>The requested order could not be located.</p>
        <Button onClick={() => router.push('/vendor/orders')}>Back to Queue</Button>
      </div>
    );
  }

  const timelineSteps = [
    { label: 'Order Received', desc: `Placed at ${order.placedAt}`, completed: true, icon: <Package size={14} /> },
    { label: 'Payment Authenticated', desc: order.status !== 'PENDING' ? 'Authorized successfully' : 'Awaiting confirmation', completed: order.status !== 'PENDING', icon: <ShieldCheck size={14} /> },
    { label: 'Carrier Dispatch', desc: ['SHIPPED', 'DELIVERED'].includes(order.status) ? 'Passed to transport node' : 'Under preparation', completed: ['SHIPPED', 'DELIVERED'].includes(order.status), icon: <Truck size={14} /> },
    { label: 'Successfully Delivered', desc: order.status === 'DELIVERED' ? 'Delivery signed by buyer' : 'Pending transport', completed: order.status === 'DELIVERED', icon: <CheckCircle size={14} /> }
  ];

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      {/* Back button */}
      <div>
        <button
          onClick={() => router.push('/vendor/orders')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
        >
          <ArrowLeft size={14} /> Back to Orders Queue
        </button>
      </div>

      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--sp-4)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
            Fulfillment Dispatch Node: {order.orderNumber}
          </h1>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Registered at {order.placedAt}</span>
        </div>
        <span style={{
          padding: '4px 12px',
          borderRadius: '99px',
          fontSize: 'var(--fs-xs)',
          fontWeight: 'bold',
          backgroundColor: order.status === 'PAID' || order.status === 'DELIVERED' ? 'var(--status-success-light)' : 'var(--status-warning-light)',
          color: order.status === 'PAID' || order.status === 'DELIVERED' ? 'var(--status-success)' : 'var(--status-warning)'
        }}>
          Status: {order.status}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 'var(--sp-6)', alignItems: 'start' }}>
        {/* Left: Items list & dispatch details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
          {/* Items card */}
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
            <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'bold', color: 'var(--text-primary)', margin: '0 0 var(--sp-4) 0' }}>Ordered Items</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
              {order.items?.map((item: any, idx: number) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 'var(--sp-3)', alignItems: 'center' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '4px', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>📦</div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>{item.product?.name || 'Item Name'}</span>
                      <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Qty: {item.quantity || 1}</span>
                    </div>
                  </div>
                  <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>${((item.product?.price || item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', marginTop: 'var(--sp-4)', paddingTop: 'var(--sp-4)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                <span>Subtotal</span>
                <span>${order.subtotal?.toFixed(2) || order.total.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                <span>Discount Code Coupon</span>
                <span>-${order.discount?.toFixed(2) || '0.00'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)', paddingTop: '6px', borderTop: '1px dashed var(--border-color)' }}>
                <span>Total Amount Paid</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Delivery destination card */}
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
            <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'bold', color: 'var(--text-primary)', margin: '0 0 var(--sp-4) 0' }}>Logistics Destination</h4>
            <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <strong style={{ color: 'var(--text-primary)' }}>{order.shippingAddress?.fullName || 'John Doe'}</strong>
              <span>{order.shippingAddress?.addressLine1 || 'Cargo Terminal Air Node 12'}</span>
              <span>{order.shippingAddress?.city || 'Houston'}, {order.shippingAddress?.state || 'TX'} {order.shippingAddress?.postalCode || '77001'}</span>
              <span>United States</span>
            </div>
          </div>
        </div>

        {/* Right: Step tracking timeline */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'bold', color: 'var(--text-primary)', margin: 0 }}>Fulfillment Timeline</h4>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            {timelineSteps.map((step, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 'var(--sp-3)', position: 'relative' }}>
                {idx < 3 && (
                  <div style={{
                    position: 'absolute',
                    left: '12px',
                    top: '24px',
                    bottom: '-16px',
                    width: '2px',
                    backgroundColor: step.completed ? 'var(--status-success)' : 'var(--border-color)'
                  }} />
                )}
                
                <div style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  backgroundColor: step.completed ? 'var(--status-success-light)' : 'var(--bg-secondary)',
                  color: step.completed ? 'var(--status-success)' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: step.completed ? 'none' : '1px solid var(--border-color)',
                  zIndex: 2
                }}>
                  {step.icon}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: step.completed ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                    {step.label}
                  </span>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
                    {step.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
