import React, { useState, useEffect } from 'react';
import { db, isFirebaseConfigured } from '../firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import StatCard from './StatCard';
import LeadTable from './LeadTable';
import { Users, Send, Eye, Percent, MousePointer, BarChart3, HelpCircle } from 'lucide-react';

export default function Dashboard() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe = () => {};

    if (isFirebaseConfigured && db) {
      try {
        const leadsQuery = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
        
        unsubscribe = onSnapshot(leadsQuery, 
          (snapshot) => {
            const list = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
            setLeads(list);
            setLoading(false);
          }, 
          (error) => {
            console.error("Real-time listener failed, check firestore security rules:", error);
            setLoading(false);
          }
        );
      } catch (err) {
        console.error("Failed to setup real-time listener:", err);
        setLoading(false);
      }
    } else {
      // Mock mode / LocalStorage listener
      const loadMockLeads = () => {
        try {
          const list = JSON.parse(localStorage.getItem('mock_leads') || '[]');
          setLeads(list);
        } catch (e) {
          console.error("Failed to load local storage leads:", e);
        }
        setLoading(false);
      };

      loadMockLeads();

      // Listen for local submission events
      window.addEventListener('mock-leads-updated', loadMockLeads);
      unsubscribe = () => {
        window.removeEventListener('mock-leads-updated', loadMockLeads);
      };
    }

    return () => unsubscribe();
  }, []);

  const totalLeads = leads.length;

  return (
    <div className="space-y-8">
      {/* Dashboard Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">System Dashboard</h2>
          <p className="text-slate-400 text-sm mt-1">
            Real-time analytics and lead tracking database.
          </p>
        </div>
        
        {!isFirebaseConfigured && (
          <span className="self-start md:self-center px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded-full font-semibold">
            Demo Local Storage Active
          </span>
        )}
      </div>

      {/* Grid of Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Leads"
          value={loading ? '...' : totalLeads}
          icon={Users}
          description="Registered system leads"
          trend={loading ? '' : `+${totalLeads}`}
          trendType="positive"
          color="indigo"
        />
        <StatCard
          title="Emails Sent"
          value="0"
          icon={Send}
          description="Autoresponder triggers"
          color="violet"
        />
        <StatCard
          title="Emails Opened"
          value="0"
          icon={Eye}
          description="Read tracking active"
          color="emerald"
        />
        <StatCard
          title="Open Rate"
          value="0.0%"
          icon={Percent}
          description="Average open metrics"
          color="rose"
        />
        <StatCard
          title="Link Clicks"
          value="0"
          icon={MousePointer}
          description="Unique URL visits"
          color="amber"
        />
        <StatCard
          title="Click Rate"
          value="0.0%"
          icon={BarChart3}
          description="Average click metrics"
          color="cyan"
        />
      </div>

      {/* Lead Database Table Section */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-white">Lead Submissions</h3>
          <p className="text-slate-400 text-xs mt-0.5">
            Table of user requirements and profile details.
          </p>
        </div>
        
        <LeadTable leads={leads} loading={loading} />
      </div>
    </div>
  );
}
