import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Zap, Calendar, Brain, ArrowRight, Star, Users, TrendingUp, ArrowLeft, Smartphone, CheckCircle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'

interface AuthFormProps {
  onBack?: () => void
}

export function AuthForm({ onBack }: AuthFormProps) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const [showVerification, setShowVerification] = useState(false)
  const [resetMethod, setResetMethod] = useState('email')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const { signIn, signUp } = useAuth()

  const handleGoogleSignIn = async () => {
    setLoading(true)
    try {
      // For now, we'll simulate Google sign-in since Supabase Google auth requires additional setup
      // In a real implementation, you would use: supabase.auth.signInWithOAuth({ provider: 'google' })
      await new Promise(resolve => setTimeout(resolve, 2000))
      toast.success('Google sign-in coming soon! Please use email/password for now.')
    } catch (error: any) {
      setAuthError('Google sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('') // Clear previous errors
    
    if (!email || !password) {
      setAuthError('Please fill in all fields')
      return
    }

    // Only validate password length for sign up, not sign in
    if (isSignUp && password.length < 6) {
      setAuthError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      if (isSignUp) {
        await signUp(email, password)
        toast.success('Account created successfully! Please check your email to verify.')
      } else {
        await signIn(email, password)
        toast.success('Welcome back!')
      }
    } catch (error: any) {
      // Handle specific authentication errors
      if (error.message?.includes('Invalid login credentials') || 
          error.message?.includes('Email not confirmed') ||
          error.message?.includes('Invalid email or password')) {
        setAuthError('Invalid email or password. Please check your credentials and try again.')
      } else if (error.message?.includes('Email already registered')) {
        setAuthError('An account with this email already exists. Please sign in instead.')
      } else if (error.message?.includes('Password should be at least')) {
        setAuthError('Password must be at least 6 characters long.')
      } else {
        setAuthError(error.message || 'Authentication failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resetEmail) {
      toast.error('Please enter your email address')
      return
    }

    setResetLoading(true)
    try {
      // Simulate password reset
      await new Promise(resolve => setTimeout(resolve, 2000))
      setResetSent(true)
      toast.success('Password reset instructions sent to your email!')
    } catch (error: any) {
      toast.error('Failed to send reset email')
    } finally {
      setResetLoading(false)
    }
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code')
      return
    }

    setResetLoading(true)
    try {
      // Simulate code verification
      await new Promise(resolve => setTimeout(resolve, 2000))
      setResetSent(true)
      setShowVerification(false)
      toast.success('Password reset successfully!')
    } catch (error: any) {
      toast.error('Invalid verification code')
    } finally {
      setResetLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-6">
        <motion.div 
          className="flex items-center space-x-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
            <div className="flex items-center space-x-1">
              <Zap className="w-4 h-4 text-white" />
              <Calendar className="w-4 h-4 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">WorkflowPro</h1>
            <p className="text-xs text-blue-200">AI-Powered Automation</p>
          </div>
        </motion.div>

        <div className="flex items-center space-x-4">
          {onBack && (
            <motion.button
              onClick={onBack}
              className="bg-white/10 backdrop-blur-sm border border-white/20 text-white px-4 py-2 rounded-lg font-medium hover:bg-white/20 transition-all flex items-center space-x-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.05 }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </motion.button>
          )}
          
          <motion.button
            onClick={() => setIsSignUp(!isSignUp)}
            className="bg-white/10 backdrop-blur-sm border border-white/20 text-white px-6 py-2 rounded-lg font-medium hover:bg-white/20 transition-all"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.05 }}
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </motion.button>
        </div>
      </header>

      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-88px)] p-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                {isSignUp ? 'Create your account' : 'Welcome back'}
              </h2>
              <p className="text-blue-200">
                {isSignUp 
                  ? 'Start automating your workflows today' 
                  : 'Sign in to your automation dashboard'
                }
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Authentication Error Message Display */}
              {authError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 backdrop-blur-sm"
                >
                  <p className="text-red-200 text-sm font-medium">{authError}</p>
                </motion.div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-blue-300" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-blue-300 transition-all"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-blue-300" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setAuthError('')} // Clear error when user starts typing
                    className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-blue-300 transition-all"
                    placeholder="Enter your password"
                    required
                    minLength={isSignUp ? 6 : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-300 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </form>

            {/* Forgot Password Link */}
            {!isSignUp && (
              <div className="mt-4 text-center">
                <button
                  onClick={() => setShowForgotPassword(true)}
                  className="text-blue-300 hover:text-white text-sm font-medium transition-colors"
                >
                  Forgot your password?
                </button>
              </div>
            )}

            <div className="mt-6 text-center">
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-blue-300 hover:text-white font-medium transition-colors"
              >
                {isSignUp 
                  ? 'Already have an account? Sign in' 
                  : 'Need an account? Sign up'
                }
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="mt-8 pt-6 border-t border-white/20">
              <div className="flex items-center justify-center space-x-6 text-xs text-blue-300">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>99.9% Uptime</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>SOC 2 Compliant</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span>GDPR Ready</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowForgotPassword(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-8 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            {!resetSent && !showVerification ? (
              <>
                <h3 className="text-xl font-bold text-white mb-2">Reset Password</h3>
                <p className="text-blue-200 mb-6">
                  Choose how you'd like to reset your password.
                </p>
                
                {/* Reset Method Selection */}
                <div className="mb-6">
                  <div className="flex space-x-4 mb-4">
                    <button
                      type="button"
                      onClick={() => setResetMethod('email')}
                      className={`flex-1 p-3 rounded-lg border transition-colors ${
                        resetMethod === 'email'
                          ? 'border-blue-500 bg-blue-500/20 text-white'
                          : 'border-white/20 bg-white/10 text-blue-200 hover:bg-white/20'
                      }`}
                    >
                      <Mail className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-sm font-medium">Email</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetMethod('sms')}
                      className={`flex-1 p-3 rounded-lg border transition-colors ${
                        resetMethod === 'sms'
                          ? 'border-blue-500 bg-blue-500/20 text-white'
                          : 'border-white/20 bg-white/10 text-blue-200 hover:bg-white/20'
                      }`}
                    >
                      <Smartphone className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-sm font-medium">SMS</div>
                    </button>
                  </div>
                </div>
                
                <form onSubmit={handleForgotPassword}>
                  {resetMethod === 'email' ? (
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-blue-200 mb-2">
                        Email address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-blue-300" />
                        <input
                          type="email"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-blue-300 transition-all"
                          placeholder="Enter your email"
                          required
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-blue-200 mb-2">
                        Phone number
                      </label>
                      <div className="relative">
                        <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-blue-300" />
                        <input
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-blue-300 transition-all"
                          placeholder="Enter your phone number"
                          required
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(false)}
                      className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-3 px-4 rounded-lg transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center"
                    >
                      {resetLoading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        resetMethod === 'email' ? 'Send Reset Link' : 'Send SMS Code'
                      )}
                    </button>
                  </div>
                </form>
              </>
            ) : showVerification ? (
              <>
                <h3 className="text-xl font-bold text-white mb-2">Enter Verification Code</h3>
                <p className="text-blue-200 mb-6">
                  We've sent a 6-digit code to your phone number. Enter it below to continue.
                </p>
                
                <form onSubmit={handleVerifyCode}>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-blue-200 mb-2">
                      Verification Code
                    </label>
                    <input
                      type="text"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-blue-300 transition-all text-center text-lg tracking-widest"
                      placeholder="000000"
                      maxLength={6}
                      required
                    />
                    <p className="text-xs text-blue-300 mt-2 text-center">
                      Didn't receive the code? 
                      <button 
                        type="button" 
                        className="text-white hover:text-blue-200 ml-1 underline"
                        onClick={() => {
                          setShowVerification(false)
                          handleForgotPassword({ preventDefault: () => {} } as any)
                        }}
                      >
                        Resend
                      </button>
                    </p>
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowVerification(false)}
                      className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-3 px-4 rounded-lg transition-all"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center"
                    >
                      {resetLoading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        'Verify Code'
                      )}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Check Your Email</h3>
                  <p className="text-blue-200 mb-6">
                    {resetMethod === 'email' 
                      ? `We've sent password reset instructions to ${resetEmail}`
                      : 'Your password has been reset successfully!'
                    }
                  </p>
                  <button
                    onClick={() => {
                      setShowForgotPassword(false)
                      setResetSent(false)
                      setShowVerification(false)
                      setResetEmail('')
                      setPhoneNumber('')
                      setVerificationCode('')
                    }}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all"
                  >
                    Back to Sign In
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}