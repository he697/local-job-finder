'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface NearbyJob {
  id: string;
  title: string;
  description: string;
  pay_rate: string;
  shop_name: string;
  address_text: string;
  latitude: number;
  longitude: number;
  distance_km: number;
}

export default function SeekerHomePage() {
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [jobs, setJobs] = useState<NearbyJob[]>([]);
  const [loading, setLoading] = useState(false);

  // Request location on load
  useEffect(() => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLoc(coords);
          fetchNearestJobs(coords.lat, coords.lng);
        },
        () => {
          setLoading(false);
          alert('Location access is required to show jobs near you.');
        }
      );
    }
  }, []);

  // Run PostGIS Spatial RPC
  const fetchNearestJobs = async (lat: number, lng: number) => {
    const { data, error } = await supabase.rpc('get_nearby_jobs', {
      user_lat: lat,
      user_lng: lng,
      radius_meters: 10000 // 10 km radius
    });

    if (!error && data) {
      setJobs(data);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 font-sans">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-black text-blue-600">📍 LocalJobFinder</h1>
          <p className="text-xs text-gray-500">Nearest vacancies near your device location</p>
        </div>
        <a href="/post-job" className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold">
          + Post Shop Job
        </a>
      </header>

      {loading ? (
        <div className="p-12 text-center text-gray-500">Finding jobs near you...</div>
      ) : !userLoc ? (
        <div className="p-8 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-center">
          Please allow GPS location access on your phone to view jobs nearby.
        </div>
      ) : jobs.length === 0 ? (
        <div className="p-8 bg-gray-50 border rounded-xl text-center text-gray-600">
          No active job openings within 10 km right now.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Found {jobs.length} Jobs Nearby
          </div>

          {jobs.map((job) => (
            <div key={job.id} className="border rounded-2xl p-5 bg-white shadow-sm hover:border-blue-500 transition">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full inline-block mb-1">
                    📍 {job.distance_km} km away
                  </span>
                  <h2 className="text-xl font-black text-gray-900">{job.title}</h2>
                  <p className="text-sm font-semibold text-gray-700">🏪 {job.shop_name}</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-emerald-600">{job.pay_rate}</span>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-3">{job.description}</p>
              <p className="text-xs text-gray-500 mb-4">📍 {job.address_text}</p>

              <div className="flex gap-2">
                <a
                  href={`https://maps.google.com/?q=${job.latitude},${job.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center bg-gray-100 hover:bg-gray-200 font-bold py-2.5 rounded-xl text-xs text-gray-800"
                >
                  Directions on Map
                </a>
                <button
                  onClick={() => alert(`To apply, visit ${job.shop_name} directly at ${job.address_text}`)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs"
                >
                  Quick Apply / Contact
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}