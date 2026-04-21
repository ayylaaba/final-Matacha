"use client";

import React from 'react'
import Image from "next/image";
import coupleImage from "../../../public/rose/rose4.jpg";
import { arvo, exo2 } from "@/font";
import { FcGoogle } from "react-icons/fc";
import { ArrowRight, Heart, Mail, Lock, User, Eye, EyeOff, Check, X } from "lucide-react"
import { ImFacebook2 } from "react-icons/im";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const router = useRouter();

  // Password strength criteria
  const passwordCriteria = {
    minLength: 8,
    hasUpperCase: /[A-Z]/.test(formData.password),
    hasLowerCase: /[a-z]/.test(formData.password),
    hasNumber: /\d/.test(formData.password),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
  };

  // Validation rules
  const validationRules = {
    username: (value) => {
      if (!value) return 'Username is required';
      if (value.length < 3) return 'Username must be at least 3 characters';
      if (value.length > 20) return 'Username must be less than 20 characters';
      if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Username can only contain letters, numbers, and underscores';
      return null;
    },
    email: (value) => {
      if (!value) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address';
      return null;
    },
    password: (value) => {
      if (!value) return 'Password is required';
      if (value.length < passwordCriteria.minLength) return `Password must be at least ${passwordCriteria.minLength} characters`;
      if (!passwordCriteria.hasUpperCase) return 'Password must contain at least one uppercase letter';
      if (!passwordCriteria.hasLowerCase) return 'Password must contain at least one lowercase letter';
      if (!passwordCriteria.hasNumber) return 'Password must contain at least one number';
      if (!passwordCriteria.hasSpecialChar) return 'Password must contain at least one special character';
      return null;
    },
    confirmPassword: (value) => {
      if (!value) return 'Please confirm your password';
      if (value !== formData.password) return 'Passwords do not match';
      return null;
    },
    agreeToTerms: (value) => {
      if (!value) return 'You must agree to the terms and conditions';
      return null;
    }
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
      const res = await fetch('/api/check-auth', {
        method: 'GET',
        credentials: 'include'
      });
      const data = await res.json();
      if (data.redirect) {
        router.push('/');
      }
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setServerError('');
    
    // Real-time validation for touched fields
    if (touched[field]) {
      validateField(field, value);
    }
  };

  const validateField = (field, value) => {
    const error = validationRules[field](value);
    setErrors(prev => ({
      ...prev,
      [field]: error
    }));
    return !error;
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationRules).forEach(field => {
      const error = validationRules[field](formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched({
      username: true,
      email: true,
      password: true,
      confirmPassword: true,
      agreeToTerms: true
    });
    
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: formData.username, 
          email: formData.email, 
          password: formData.password 
        }),
      });

      const resData = await res.json();

      if (!res.ok) {
        setServerError(resData.error || 'Registration failed');
        return;
      }

      if (resData.needsVerification) {
        router.push(`/verify-email?email=${encodeURIComponent(formData.email)}`);
      } else {
        router.push("/login");
      }

    } catch (error) {
      setServerError('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getInputClassName = (field) => {
    const baseClass = 'pl-10 pr-4 py-2 w-80 border rounded-lg focus:outline-none focus:ring-2 transition-colors';
    
    if (errors[field] && touched[field]) {
      return `${baseClass} border-red-500 focus:ring-red-400 bg-red-50`;
    } else if (!errors[field] && formData[field] && touched[field]) {
      return `${baseClass} border-green-500 focus:ring-green-400 bg-green-50`;
    } else {
      return `${baseClass} border-gray-300 focus:ring-rose-400`;
    }
  };

  return (
    <div className='flex justify-center items-center min-h-screen w-full py-8 mt-10 mb-20'>
      <div className="fixed inset-0 -z-10">
        <Image src={coupleImage}
          alt="couples"
          fill
          priority
          className="object-cover blur-[2px] brightness-70"
        />
      </div>
      <div className='absolute bg-gray-100 mt-10 h-[850px] w-[500px] rounded-lg shadow-lg'>
        <div className='flex justify-center items-center mt-10'>
          <Heart className="flex justify-center items-center w-15 h-15 p-2 bg-gradient-to-r from-rose-400 to-pink-500 rounded-2xl text-white mb-3" />
        </div>
        <div className='flex flex-col justify-center items-center gap-y-2 mt-4'>
          <h1 className={`text-4xl bg-gradient-to-r from-rose-400 via-pink-500 to-orange-200 bg-clip-text text-transparent font-bold mb-2 ${arvo.className}`}>
            Find Your Match
          </h1>
          <p className={`text-gray-600 mb-6 text-[15px] ${exo2.className}`}>
            Create your account to start connecting
          </p>
        </div>

        {/* Server Error */}
        {serverError && (
          <div className="mx-auto w-80 mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm flex items-center">
            <X className="h-4 w-4 mr-2" />
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className='flex flex-col justify-center items-center gap-y-4'>
          {/* Username */}
          <div className='relative'>
            <User className='absolute h-4 w-4 left-3 top-3.5 text-gray-400' />
            <input 
              value={formData.username}
              onChange={(e) => handleChange('username', e.target.value)}
              onBlur={() => handleBlur('username')}
              type="text" 
              placeholder='Username' 
              className={getInputClassName('username')}
            />
            {touched.username && !errors.username && formData.username && (
              <Check className='absolute h-4 w-4 right-3 top-3.5 text-green-500' />
            )}
            {touched.username && errors.username && (
              <X className='absolute h-4 w-4 right-3 top-3.5 text-red-500' />
            )}
          </div>
          {touched.username && errors.username && (
            <p className="text-red-500 text-sm w-80 -mt-2">{errors.username}</p>
          )}

          {/* Email */}
          <div className='relative'>
            <Mail className='absolute h-4 w-4 left-3 top-3.5 text-gray-400' />
            <input 
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              type="email" 
              placeholder='Email' 
              className={getInputClassName('email')}
            />
            {touched.email && !errors.email && formData.email && (
              <Check className='absolute h-4 w-4 right-3 top-3.5 text-green-500' />
            )}
            {touched.email && errors.email && (
              <X className='absolute h-4 w-4 right-3 top-3.5 text-red-500' />
            )}
          </div>
          {touched.email && errors.email && (
            <p className="text-red-500 text-sm w-80 -mt-2">{errors.email}</p>
          )}

          {/* Password */}
          <div className='relative'>
            <Lock className='absolute h-4 w-4 left-3 top-3.5 text-gray-400' />
            <input 
              value={formData.password}
              onChange={(e) => handleChange('password', e.target.value)}
              onBlur={() => handleBlur('password')}
              type={isPasswordVisible ? "text" : "password"} 
              placeholder='Password' 
              className={getInputClassName('password')}
            />
            <button 
              type="button"
              onClick={() => setIsPasswordVisible(!isPasswordVisible)}
              className='absolute right-3 top-3.5 text-gray-400 hover:text-gray-600'
            >
              {isPasswordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          
          {/* Password Strength Indicator */}
          {formData.password && (
            <div className="w-80 -mt-2">
              <div className="text-sm text-gray-600 mb-2">Password strength:</div>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className={`flex items-center ${passwordCriteria.minLength ? 'text-green-600' : 'text-red-500'}`}>
                  {passwordCriteria.minLength ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                  8+ characters
                </div>
                <div className={`flex items-center ${passwordCriteria.hasUpperCase ? 'text-green-600' : 'text-red-500'}`}>
                  {passwordCriteria.hasUpperCase ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                  Uppercase letter
                </div>
                <div className={`flex items-center ${passwordCriteria.hasLowerCase ? 'text-green-600' : 'text-red-500'}`}>
                  {passwordCriteria.hasLowerCase ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                  Lowercase letter
                </div>
                <div className={`flex items-center ${passwordCriteria.hasNumber ? 'text-green-600' : 'text-red-500'}`}>
                  {passwordCriteria.hasNumber ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                  Number
                </div>
                <div className={`flex items-center ${passwordCriteria.hasSpecialChar ? 'text-green-600' : 'text-red-500'}`}>
                  {passwordCriteria.hasSpecialChar ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                  Special character
                </div>
              </div>
            </div>
          )}
          {touched.password && errors.password && (
            <p className="text-red-500 text-sm w-80 -mt-2">{errors.password}</p>
          )}

          {/* Confirm Password */}
          <div className='relative'>
            <Lock className='absolute h-4 w-4 left-3 top-3.5 text-gray-400' />
            <input 
              value={formData.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              onBlur={() => handleBlur('confirmPassword')}
              type={isConfirmPasswordVisible ? "text" : "password"} 
              placeholder='Confirm Password' 
              className={getInputClassName('confirmPassword')}
            />
            <button 
              type="button"
              onClick={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
              className='absolute right-3 top-3.5 text-gray-400 hover:text-gray-600'
            >
              {isConfirmPasswordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            {touched.confirmPassword && !errors.confirmPassword && formData.confirmPassword && (
              <Check className='absolute h-4 w-4 right-8 top-3.5 text-green-500' />
            )}
            {touched.confirmPassword && errors.confirmPassword && (
              <X className='absolute h-4 w-4 right-8 top-3.5 text-red-500' />
            )}
          </div>
          {touched.confirmPassword && errors.confirmPassword && (
            <p className="text-red-500 text-sm w-80 -mt-2">{errors.confirmPassword}</p>
          )}

          {/* Terms Agreement */}
          <div className='w-80 flex items-start'>
            <input 
              type="checkbox" 
              checked={formData.agreeToTerms}
              onChange={(e) => handleChange('agreeToTerms', e.target.checked)}
              onBlur={() => handleBlur('agreeToTerms')}
              className='h-4 w-4 text-rose-500 focus:ring-rose-400 border-gray-300 rounded mt-1' 
            />
            <span className='ml-2 text-sm text-gray-600'>
              I agree to the <a href="#" className='text-rose-500 hover:underline'>Terms of Service</a> and <a href="#" className='text-rose-500 hover:underline'>Privacy Policy</a>
            </span>
          </div>
          {touched.agreeToTerms && errors.agreeToTerms && (
            <p className="text-red-500 text-sm w-80 -mt-2">{errors.agreeToTerms}</p>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-80 h-12 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 
              text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 
              shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Creating Account...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Rest of your component remains the same */}
        <div className='flex justify-center items-center mt-6'>
          <span className='absolute border-t border-gray-300 w-80'></span>
          <div className='relative bg-white px-4 text-gray-600 text-sm'>
            <p className=''>or continue with</p>
          </div>
        </div>
        <div className='flex flex-row row-2 justify-center items-center mt-4'>
          <div>
            <button type="button" className='w-40 h-15 border border-gray-300 rounded-xl flex items-center justify-center mr-4 mt-4 hover:shadow-md transition'>
              <div className="flex items-center gap-2 p-2">
                <FcGoogle />
                <span className='text-gray-600 font-semibold'>Google</span>
              </div>
            </button>
          </div>
          <div>
            <button type="button" className='w-40 h-15 border border-gray-300 rounded-xl flex items-center justify-center mr-4 mt-4 hover:shadow-md transition'>
              <div className="flex items-center gap-2 p-2">
                <ImFacebook2 />
                <span className='text-gray-600 font-semibold'>Facebook</span>
              </div>
            </button>
          </div>
        </div>
        <div className='relative flex justify-center items-center top-8'>
          <p className='text-gray-600 '>
            Already have an account?
          </p>
          <Link href={"../login"} className='text-rose-500 hover:underline ml-2'>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Register;
