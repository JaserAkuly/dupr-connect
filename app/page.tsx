'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { BarChart3, Search, Zap, Brain, Users, Trophy, TrendingUp, Target, Sparkles } from 'lucide-react'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true })

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading your experience...</p>
        </motion.div>
      </div>
    )
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.2,
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  }

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Analytics",
      description: "Get intelligent insights into your game performance with advanced machine learning algorithms that analyze your playing patterns.",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: Search,
      title: "Smart Player Search",
      description: "Find and compare with players worldwide. Discover opponents, track rankings, and build your network in the pickleball community.",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      icon: Target,
      title: "Match Simulation",
      description: "Predict match outcomes using advanced algorithms. Prepare strategies and understand your chances before stepping on the court.",
      gradient: "from-green-500 to-emerald-500"
    },
    {
      icon: Users,
      title: "Head-to-Head Analysis",
      description: "Deep dive into player comparisons with detailed head-to-head statistics, historical data, and performance predictions.",
      gradient: "from-orange-500 to-red-500"
    },
    {
      icon: TrendingUp,
      title: "Performance Trends",
      description: "Track your improvement over time with comprehensive trend analysis and personalized recommendations for growth.",
      gradient: "from-indigo-500 to-purple-500"
    },
    {
      icon: Trophy,
      title: "Achievement Tracking",
      description: "Monitor your milestones, celebrate achievements, and stay motivated with gamified progress tracking.",
      gradient: "from-yellow-500 to-orange-500"
    }
  ]

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100"></div>
      <div className="absolute inset-0 bg-dot-pattern opacity-30"></div>
      
      {/* Floating Orbs */}
      <motion.div 
        className="absolute top-20 left-10 w-72 h-72 bg-primary-400/20 rounded-full blur-3xl"
        animate={{ 
          x: [0, 100, 0],
          y: [0, -50, 0],
          scale: [1, 1.2, 1]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl"
        animate={{ 
          x: [0, -80, 0],
          y: [0, 60, 0],
          scale: [1, 0.8, 1]
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10">
        {/* Hero Section */}
        <motion.div 
          className="container mx-auto px-4 py-20 lg:py-32"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <div className="text-center max-w-5xl mx-auto">
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center px-4 py-2 rounded-full bg-primary-100 text-primary-700 text-sm font-medium mb-8"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              AI-Powered Pickleball Analytics Platform
            </motion.div>
            
            <motion.h1 
              variants={itemVariants}
              className="text-6xl lg:text-7xl font-bold mb-8 leading-tight"
            >
              <span className="gradient-text text-shadow-lg">DUPR Connect</span>
              <br />
              <span className="text-gray-900">Elevate Your Game</span>
            </motion.h1>
            
            <motion.p 
              variants={itemVariants}
              className="text-xl lg:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed"
            >
              Unlock the power of AI-driven analytics to transform your pickleball journey. 
              Get detailed insights, player comparisons, match simulations, and performance predictions 
              that aren't available anywhere else.
            </motion.p>
            
            <motion.div 
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
            >
              <Link 
                href="/auth/register" 
                className="btn btn-primary px-8 py-4 text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105"
              >
                Start Free Analysis
                <Zap className="w-5 h-5 ml-2" />
              </Link>
              <Link 
                href="/auth/login" 
                className="btn btn-secondary px-8 py-4 text-lg font-semibold"
              >
                Sign In
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div 
              variants={itemVariants}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto"
            >
              <div className="stats-card floating-card">
                <div className="stats-number">10K+</div>
                <div className="stats-label">Players Analyzed</div>
              </div>
              <div className="stats-card floating-card" style={{ animationDelay: '1s' }}>
                <div className="stats-number">50M+</div>
                <div className="stats-label">Data Points</div>
              </div>
              <div className="stats-card floating-card" style={{ animationDelay: '2s' }}>
                <div className="stats-number">95%</div>
                <div className="stats-label">Accuracy Rate</div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Features Section */}
        <motion.div 
          ref={ref}
          className="container mx-auto px-4 py-20"
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Powerful Features for
              <span className="gradient-text"> Every Player</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our AI-powered platform provides insights that go beyond basic statistics, 
              helping you understand your game at a deeper level.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="card-premium p-8 group hover:scale-105 transition-all duration-500"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.gradient} p-4 mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-full h-full text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-primary-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div 
          className="container mx-auto px-4 py-20"
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <div className="card-premium p-12 text-center glow-border">
            <h3 className="text-4xl font-bold text-gray-900 mb-6">
              Ready to Transform Your Game?
            </h3>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Join thousands of players who are already using AI-powered analytics 
              to improve their pickleball performance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/auth/register" 
                className="btn btn-primary px-8 py-4 text-lg font-semibold"
              >
                Get Started Free
              </Link>
              <Link 
                href="/demo" 
                className="btn btn-outline px-8 py-4 text-lg font-semibold"
              >
                View Demo
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}