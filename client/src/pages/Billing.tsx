import { useState, useEffect } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { HiOutlineCheck, HiOutlineCreditCard } from 'react-icons/hi';

const Billing = () => {
  const [plans, setPlans] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [plansRes, subRes, payRes] = await Promise.all([api.get('/billing/plans'), api.get('/billing/subscription'), api.get('/billing/payments')]);
        setPlans(plansRes.data); setSubscription(subRes.data); setPayments(payRes.data);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleSubscribe = async (planName: string) => {
    try {
      const { data } = await api.post('/billing/subscribe', { plan_name: planName });
      setSubscription(data); toast.success(`Subscribed to ${planName} plan!`);
      const payRes = await api.get('/billing/payments'); setPayments(payRes.data);
    } catch (error: any) { toast.error(error.response?.data?.error || 'Failed to subscribe'); }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8">
      <div><h1 className="text-3xl font-bold text-dark-900">Billing & Subscription</h1><p className="text-dark-500 mt-1">Manage your institution's subscription plan</p></div>
      {subscription && (
        <div className="card p-6 border-primary-200 bg-primary-50/30">
          <div className="flex items-center gap-3 mb-2"><HiOutlineCreditCard className="w-6 h-6 text-primary-400" /><h3 className="text-lg font-semibold text-dark-900">Current Plan: {subscription.plan_name}</h3></div>
          <p className="text-dark-500">${subscription.price}/month &middot; Status: <span className="font-medium text-green-600 capitalize">{subscription.status}</span></p>
          {subscription.current_period_end && <p className="text-sm text-dark-400 mt-1">Current period ends: {new Date(subscription.current_period_end).toLocaleDateString()}</p>}
        </div>
      )}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const isCurrent = subscription?.plan_name === plan.name;
          return (
            <div key={plan.name} className={`card p-6 ${isCurrent ? 'ring-2 ring-primary-300' : ''}`}>
              <h3 className="text-xl font-bold text-dark-900">{plan.name}</h3>
              <div className="mt-2 mb-4"><span className="text-3xl font-bold">${plan.price}</span><span className="text-dark-400">/mo</span></div>
              <ul className="space-y-2 mb-6">
                {plan.features.map((f: string) => (<li key={f} className="flex items-center gap-2 text-sm text-dark-600"><HiOutlineCheck className="w-4 h-4 text-primary-400 flex-shrink-0" />{f}</li>))}
              </ul>
              <button onClick={() => handleSubscribe(plan.name)} disabled={isCurrent}
                className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${isCurrent ? 'bg-dark-100 text-dark-400 cursor-not-allowed' : 'btn-primary'}`}>
                {isCurrent ? 'Current Plan' : 'Select Plan'}
              </button>
            </div>
          );
        })}
      </div>
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dark-900 mb-6">Payment History</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-dark-100">
              <th className="text-left py-3 px-4 text-sm font-medium text-dark-500">Description</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-dark-500">Amount</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-dark-500">Status</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-dark-500">Date</th>
            </tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-dark-50">
                  <td className="py-3 px-4 text-sm">{p.description}</td>
                  <td className="py-3 px-4 text-sm font-medium">${p.amount}</td>
                  <td className="py-3 px-4"><span className={`px-2 py-1 rounded-lg text-xs font-medium ${p.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.status}</span></td>
                  <td className="py-3 px-4 text-sm text-dark-500">{new Date(p.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-dark-400">No payments yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Billing;
