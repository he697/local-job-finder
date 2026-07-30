'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface JobItem {
  id: string;
  title: string;
  description: string;
  pay_rate: string;
  latitude: number;
  longitude: number;
  created_at: string;
  shops: { shop_name: string; address_text: string };
}

export default function AdminPage() {
  const [jobs, setJobs] = useState<JobItem[]>([]);

  const fetchQueue = async () => {
    const { data } = await supabase
      .from('jobs')
      .select('*, shops(shop_name, address_text)')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    if (data) setJobs(data);
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleAction = async (id: string, status: 'approved' | 'rejected') => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
    await supabase.from('jobs').update({ status }).eq('id', id);
  };

  return (
    <div className="max-w-3xl mx-auto p-6 font-sans">
      <h1 className="text-2xl font-black mb-6">Admin 24-Hour Verification Queue ({jobs.length})</h1>

      {jobs.length === 0 ? (
        <div className="p-8 bg-green-50 text-green-800 rounded-xl font-bold text-center">
          ✅ All clear! No pending submissions to verify.
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const hoursLeft = Math.round(
              (new Date(job.created_at).getTime() + 24 * 3600 * 1000 - Date.now()) / (3600 * 1000)
            );

            return (
              <div key={job.id} className="border p-5 rounded-xl bg-white shadow-sm flex justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex gap-2 items-center">
                    <span className="font-bold text-lg">{job.title}</span>
                    <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold">
                      {hoursLeft}h remaining
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-gray-700">
                    🏪 {job.shops?.shop_name} ({job.shops?.address_text})
                  </p>
                  <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">"{job.description}"</p>
                  <p className="text-xs font-bold text-emerald-600">Pay: {job.pay_rate}</p>
                  
                  <a
                    href={`https://maps.google.com/?q=${job.latitude},${job.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-600 underline inline-block pt-1"
                  >
                    📍 Verify Shop Location on Google Maps
                  </a>
                </div>

                <div className="flex flex-col gap-2 justify-center">
                  <button
                    onClick={() => handleAction(job.id, 'approved')}
                    className="bg-green-600 text-white font-bold px-4 py-2 rounded-lg text-sm"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleAction(job.id, 'rejected')}
                    className="bg-red-50 text-red-600 border font-bold px-4 py-2 rounded-lg text-sm"
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}