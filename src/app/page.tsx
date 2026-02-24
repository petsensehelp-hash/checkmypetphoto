'use client';

import { useState, useRef } from 'react';

export default function Home() {
  const [petType, setPetType] = useState<'dog' | 'cat'>('dog');
  const [image, setImage] = useState<string | null>(null);
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handlePayment = async () => {
    if (!image) return;
    setLoading(true);

    sessionStorage.setItem('petImage', image);
    sessionStorage.setItem('petType', petType);
    sessionStorage.setItem('symptoms', symptoms);

    try {
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data.error) throw new Error(data.error);
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      alert('Error: ' + (error.message || 'Try again.'));
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <main className="min-h-screen bg-blue-50 py-8 px-4 md:px-6">
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <h1 className="text-3xl md:text-4xl font-bold text-center mb-3 text-gray-900">
          Is Your Pet Okay Right Now? 🩺🐾
        </h1>
        <p className="text-lg md:text-xl text-center text-gray-700 mb-8">
          Upload a photo → Get instant AI health insights → Only $4.99
        </p>

        <div className="flex justify-center gap-4 mb-6">
          <button
            onClick={() => setPetType('dog')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-base transition-all ${
              petType === 'dog'
                ? 'bg-blue-600 text-white shadow-md scale-105'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <span className="text-xl">🐶</span> Dog
          </button>
          <button
            onClick={() => setPetType('cat')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-base transition-all ${
              petType === 'cat'
                ? 'bg-pink-600 text-white shadow-md scale-105'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <span className="text-xl">🐱</span> Cat
          </button>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-4 border-dashed rounded-xl p-8 md:p-10 text-center cursor-pointer transition-all duration-300 min-h-[220px] flex items-center justify-center ${
            dragActive
              ? 'border-blue-600 bg-blue-50 scale-[1.01] shadow-md'
              : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
          }`}
        >
          {image ? (
            <div className="relative group w-full max-w-sm mx-auto">
              <img
                src={image}
                alt="Your pet photo"
                className="w-full h-auto max-h-64 object-contain rounded-lg shadow transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-white font-medium text-base px-5 py-2 bg-blue-600 rounded shadow">
                  Change photo
                </span>
              </div>
            </div>
          ) : (
            <div className="py-8">
              <p className="text-gray-600 text-lg font-medium mb-2">
                Click or drag & drop photo here
              </p>
              <p className="text-gray-500 text-sm">
                JPG / PNG • Recommended max 5–8 MB
              </p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="mt-6 mb-6">
          <label className="block text-gray-700 font-semibold mb-2">
            Observed symptoms (optional)
          </label>
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="e.g., scratching, not eating, limping..."
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
            rows={3}
          />
        </div>

        <button
          onClick={handlePayment}
          disabled={!image || loading}
          className={`w-full py-4 rounded-xl font-bold text-lg transition-all disabled:bg-gray-400 disabled:cursor-not-allowed ${
            loading ? 'bg-green-700' : 'bg-green-600 hover:bg-green-700'
          } text-white shadow`}
        >
          {loading ? (
            <div className="flex items-center justify-center gap-3">
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Processing...
            </div>
          ) : (
            'Pay $4.99 & Analyze'
          )}
        </button>

        <p className="text-center text-gray-500 text-sm mt-5">
          Secured by Stripe • One-time payment
        </p>
        <p className="text-center text-gray-400 text-xs mt-3">
          ⚠️ This is not a replacement for professional veterinary care.
        </p>
      </div>
    </main>
  );
}