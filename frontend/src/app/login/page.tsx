"use client";

import React from 'react'
import Image from "next/image";
import coupleImage from "../../../public/rose/rose4.jpg";
import { Lock, Mail } from 'lucide-react';
import { Heart } from 'lucide-react';
import { arvo, exo2 } from "@/font";
import { FcGoogle } from "react-icons/fc";
import { ImFacebook2 } from "react-icons/im";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation'; // Import useRouter

const Login = () => {

  const router = useRouter(); // Initialize the router
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  // Add this at the top of your component to catch any React errors

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Handle login logic here
    let data;
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: "include", // needed if using cookies for session
        body: JSON.stringify({ email, password }),
      }).catch((err) => {
        return null;
      });

      if (!res) {
        setError('Network error. Please try again later.');
        return;
      }
      data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Login failed');
        return;
      }
      // ✅ Handle redirect case (already logged in)
      if (data.redirect) {
        router.push('/home');
        return;
      }
      // ✅ Handle successful login
      if (data.message === "Login successful") {
        // Store user data
        localStorage.setItem('userId', data.user.id);
        localStorage.setItem('token', data.token);
        if (data.user.isprofilecomplete) {
          console.log('Profile complete, redirecting to home');
          router.push('/home');
        } else {
          console.log('Profile incomplete, redirecting to edit');
          router.push('/edit');
        }
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (error) {
      setError(data.message || 'Login failed');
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
      <div className='absolute bg-gray-100 mt-10 h-[700px] w-[500px] rounded-lg shadow-lg'>
        <div className='flex justify-center items-center mt-10'>
          <Heart className="flex  justify-center items-center w-15 h-15 p-2 bg-gradient-to-r from-rose-400 to-pink-500  rounded-2xl text-white mb-3" />
        </div>
        <div className='flex flex-col justify-center items-center gap-y-2 mt-4'>
          <h1 className={`text-4xl bg-gradient-to-r from-rose-400 via-pink-500 to-orange-200 bg-clip-text text-transparent font-bold mb-2 ${arvo.className}`}>
            Welcome Back
          </h1>
          <p className={`text-gray-600 mb-6 text-[15px] ${exo2.className}`}>
            Sign in to find your perfect match
          </p>
        </div>
        {/* 🔥 ADD ERROR DISPLAY HERE */}
        {error && (
          <div className="mx-auto w-80 mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center">
            {error}
          </div>
        )}
        <form onSubmit={handleLogin} className='flex flex-col justify-center items-center gap-y-4'>
          <div className='relative'>
            <Mail className='absolute h-4 w-4 left-3 top-3.5 text-gray-400' />
            <input value={email} onChange={(e) => { setEmail(e.target.value) }} type="email" placeholder='Email' className='pl-10 pr-4 py-2 w-80 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400' />
          </div>
          <div className='relative'>
            <Lock className='absolute h-4 w-4 left-3 top-3.5 text-gray-400' />
            <input value={password} onChange={(e) => { setPassword(e.target.value) }} type="password" placeholder='Password' className='pl-10 pr-4 py-2 w-80 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400' />
          </div>
          <div className='w-80 flex justify-end'>
            <a href="/forgot-password" className='text-sm text-rose-500 hover:underline'>
              Forgot Password?
            </a>
          </div>
          <button type="submit" className="w-80 h-12 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 
              text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 
              shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
            Sign In
          </button>
        </form>
        <div className='flex justify-center items-center mt-6'>
          <span className='absolute border-t border-gray-300 w-80'></span>
          <div className='relative bg-white px-4 text-gray-600 text-sm'>
            <p className=''>or continue with</p>
          </div>
        </div>
        <div className='flex flex-row row-2 justify-center items-center mt-4'>
          <div>
            <button
              onClick={() => {
                window.location.href = "/api/auth/google";
         }}
              className="w-40 h-15 border border-gray-300 rounded-xl flex items-center justify-center mr-4 mt-4 hover:shadow-md transition"
            >
              <div className="flex items-center gap-2 p-2">
                <FcGoogle />
                <span className="text-gray-600 font-semibold">Google</span>
              </div>
            </button>
          </div>
          <div>
            <button className='w-40 h-15 border border-gray-300 rounded-xl flex items-center justify-center mr-4 mt-4 hover:shadow-md transition'>
              <div className="flex items-center gap-2 p-2">
                <ImFacebook2 />
                <span className='text-gray-600 font-semibold'>Google</span>
              </div>
            </button>
          </div>
        </div>
        <div className='relative flex justify-center items-center top-8'>
          <p className='text-gray-600 '>
            Don't have an account?
          </p>
          < Link href={"../register"} className='text-rose-500 hover:underline ml-2'>
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Login;
