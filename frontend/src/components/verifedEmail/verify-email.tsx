"use client";
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function VerifyEmail() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');

  // ✅ NO AUTH CHECK HERE - this page should never check auth
  // because the user just registered and isn't authenticated yet

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code || code.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const res = await fetch('/api/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        setIsLoading(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/login?message=Email verified successfully');
      }, 2000);
    } catch (error) {
      setError('Verification failed. Please try again.');
      setIsLoading(false);
    }
  };

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <p className="text-red-500">No email provided for verification.</p>
          <button 
            onClick={() => router.push('/register')}
            className="mt-4 text-rose-500 hover:underline"
          >
            Back to Register
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h2 className="text-2xl font-bold mb-4 text-rose-500">Verify Your Email</h2>
        <p className="mb-4 text-gray-600">We sent a 6-digit code to: <strong>{email}</strong></p>
        <p className="mb-4 text-sm text-gray-500">Check your Email for the code</p>
        
        {success ? (
          <div className="bg-green-100 text-green-700 p-3 rounded mb-4">
            ✅ Email verified successfully! Redirecting to login...
          </div>
        ) : (
          <form onSubmit={handleVerify}>
            <input
              type="text"
              placeholder="Enter 6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-rose-400"
              maxLength={6}
              required
            />
            <button
              type="submit"
              disabled={isLoading || code.length !== 6}
              className="w-full bg-rose-500 text-white p-3 rounded-lg hover:bg-rose-600 disabled:opacity-50 transition duration-300"
            >
              {isLoading ? 'Verifying...' : 'Verify Email'}
            </button>
            {error && <p className="text-red-500 mt-3 text-center">{error}</p>}
          </form>
        )}
        
        <div className="mt-4 text-center">
          <button 
            onClick={() => router.push('/login')}
            className="text-rose-500 hover:underline mr-4"
          >
            Back to Login
          </button>
          <button 
            onClick={() => router.push('/register')}
            className="text-rose-500 hover:underline"
          >
            Back to Register
          </button>
        </div>
      </div>
    </div>
  );
}