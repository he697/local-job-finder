'use client';

import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function PostJobPage() {
  const [shopName, setShopName] = useState('');
  const [address, setAddress] = useState('');
  const [title, setTitle] = useState('');
  const [pay, setPay] = useState('');
  const [details, setDetails] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // One-click GPS Detection
  const handleGetLocation = () => {
    setLoadingLoc(true);
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      setLoadingLoc(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoadingLoc(false);
      },
      () => {
        alert('Could not get location. Please enable GPS permissions.');
        setLoadingLoc(false);
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) {
      alert('Please click "Use Current Location" first so job seekers can find your shop!');
      return;
    }

    // 1. Create or fetch Shop
    const { data: shopData, error: shopErr } = await supabase
      .from('shops')
      .insert({ shop_name: shopName, address_text: address })
      .select()
      .single();

    if (shopErr) {
      alert('Error creating shop profile.');
      return;
    }

    // 2. Submit Job with Pending Status
    const { error: jobErr } = await supabase.from('jobs').insert({
      shop_id: shopData.id,
      title,
      description: details,
      pay_rate: pay,
      latitude: location.lat,
      longitude: location.lng,
      status: 'pending' // Default verification queue
    });

    if (!jobErr) setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto m-6 p-6 bg-green-50 border border-green-200 rounded-2xl text-center">
        <h2 className="text-2xl font-bold text-green-800 mb-2">🎉 Job Submitted!</h2>
        <p className="text-gray-700">
          Our team is reviewing your posting. It will be verified and published on the map within <strong>24 hours</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-4 font-sans">
      <div className="bg-white border shadow-sm rounded-2xl p-6">
        <h1 className="text-2xl font-black text-gray-900 mb-1">Post a Helper Needed</h1>
        <p className="text-sm text-gray-500 mb-6">Simple form for local shopkeepers</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">1. Shop Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Quality Kirana Store"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="w-full border p-3 rounded-lg text-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">2. Shop Address / Landmark</label>
            <input
              type="text"
              required
              placeholder="e.g. Near Main Bus Stop, Main Road"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border p-3 rounded-lg text-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">3. Pin Shop Location on Map</label>
            <button
              type="button"
              onClick={handleGetLocation}
              className={`w-full p-4 rounded-lg font-bold text-white text-lg flex items-center justify-center gap-2 ${
                location ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {loadingLoc ? 'Detecting Location...' : location ? '✓ Location Saved!' : '📍 Click to Use My Current Location'}
            </button>
            {location && (
              <p className="text-xs text-gray-500 mt-1 text-center">
                Coords: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">4. Role Needed</label>
            <input
              type="text"
              required
              placeholder="e.g. Helper / Billing Cashier / Sales"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border p-3 rounded-lg text-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">5. Daily/Monthly Salary</label>
            <input
              type="text"
              required
              placeholder="e.g. Rs. 500 / day or $15 / hr"
              value={pay}
              onChange={(e) => setPay(e.target.value)}
              className="w-full border p-3 rounded-lg text-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">6. Brief Details</label>
            <textarea
              required
              rows={2}
              placeholder="e.g. Need help for 8 hours daily. Tea provided."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full border p-3 rounded-lg text-lg"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-xl text-xl shadow-lg mt-4"
          >
            Submit for Verification
          </button>
        </form>
      </div>
    </div>
  );
}