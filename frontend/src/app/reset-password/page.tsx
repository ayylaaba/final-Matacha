"use client";

import React, { useState, useEffect } from 'react';
import Image from "next/image";
import coupleImage from "../../../public/rose/rose4.jpg";
import { Lock, ArrowLeft } from 'lucide-react';
import { Heart } from 'lucide-react';
import { arvo, exo2 } from "@/font";
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

const ResetPassword = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!email || !token) {
      setError('Invalid reset link. Please request a new password reset.');
    }
  }, [email, token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          token, 
          newPassword: password 
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Password reset failed');
        return;
      }

      setSuccess(data.message);
      setTimeout(() => {
        router.push('/login?message=Password reset successfully');
      }, 3000);
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!email || !token) {
    return (
      <div className='flex justify-center items-center min-h-screen w-full py-8'>
        <div className="fixed inset-0 -z-10">
          <Image src={coupleImage} alt="couples" fill priority className="object-cover blur-[2px] brightness-70" />
        </div>
        <div className='absolute bg-gray-100 p-8 rounded-lg shadow-lg text-center'>
          <p className="text-red-500 mb-4">Invalid reset link</p>
          <Link href="/forgot-password" className='text-rose-500 hover:underline'>
            Request a new reset link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='flex justify-center items-center min-h-screen w-full py-8'>
      <div className="fixed inset-0 -z-10">
        <Image src={coupleImage} alt="couples" fill priority className="object-cover blur-[2px] brightness-70" />
      </div>
      <div className='absolute bg-gray-100 mt-10 h-[600px] w-[500px] rounded-lg shadow-lg'>
        <div className='flex justify-center items-center mt-10'>
          <Heart className="flex justify-center items-center w-15 h-15 p-2 bg-gradient-to-r from-rose-400 to-pink-500 rounded-2xl text-white mb-3" />
        </div>
        <div className='flex flex-col justify-center items-center gap-y-2 mt-4'>
          <h1 className={`text-3xl bg-gradient-to-r from-rose-400 via-pink-500 to-orange-200 bg-clip-text text-transparent font-bold mb-2 ${arvo.className}`}>
            Set New Password
          </h1>
          <p className={`text-gray-600 mb-6 text-[15px] text-center px-8 ${exo2.className}`}>
            Enter your new password below.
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
            <Lock className='absolute h-4 w-4 left-3 top-3.5 text-gray-400' />
            <input 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              type="password" 
              placeholder='New password' 
              className='pl-10 pr-4 py-2 w-80 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400' 
              required
            />
          </div>

          <div className='relative'>
            <Lock className='absolute h-4 w-4 left-3 top-3.5 text-gray-400' />
            <input 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              type="password" 
              placeholder='Confirm new password' 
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
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <div className='relative flex justify-center items-center top-8'>
          <Link href="/login" className='text-rose-500 hover:underline flex items-center gap-2'>
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;