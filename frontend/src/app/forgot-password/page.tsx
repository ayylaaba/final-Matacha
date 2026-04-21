"use client";

import React, { useState } from 'react';
import Image from "next/image";
import coupleImage from "../../../public/rose/rose4.jpg";
import { Mail, ArrowLeft } from 'lucide-react';
import { Heart } from 'lucide-react';
import { arvo, exo2 } from "@/font";
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const ForgotPassword = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        return;
      }

      setSuccess(data.message);
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='flex justify-center items-center min-h-screen w-full py-8'>
      <div className="fixed inset-0 -z-10">
        <Image src={coupleImage}
          alt="couples"
          fill
          priority
          className="object-cover blur-[2px] brightness-70"
        />
      </div>
      <div className='absolute bg-gray-100 mt-10 h-[500px] w-[500px] rounded-lg shadow-lg'>
        <div className='flex justify-center items-center mt-10'>
          <Heart className="flex justify-center items-center w-15 h-15 p-2 bg-gradient-to-r from-rose-400 to-pink-500 rounded-2xl text-white mb-3" />
        </div>
        <div className='flex flex-col justify-center items-center gap-y-2 mt-4'>
          <h1 className={`text-3xl bg-gradient-to-r from-rose-400 via-pink-500 to-orange-200 bg-clip-text text-transparent font-bold mb-2 ${arvo.className}`}>
            Reset Your Password
          </h1>
          <p className={`text-gray-600 mb-6 text-[15px] text-center px-8 ${exo2.className}`}>
            Enter your email address and we'll send you a link to reset your password.
          </p>
        </div>

        {error && (
          <div className="mx-auto w-80 mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center">
            {error}
          </div>
        )}

        {success && (
          <div className="mx-auto w-80 mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-center">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className='flex flex-col justify-center items-center gap-y-4 mt-6'>
          <div className='relative'>
            <Mail className='absolute h-4 w-4 left-3 top-3.5 text-gray-400' />
            <input 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              type="email" 
              placeholder='Enter your email' 
              className='pl-10 pr-4 py-2 w-80 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400' 
              required
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-80 h-12 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 
                text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 
                shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div className='relative flex justify-center items-center top-12'>
          <Link href="/login" className='text-rose-500 hover:underline flex items-center gap-2'>
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;