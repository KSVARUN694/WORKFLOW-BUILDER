import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Zap, Calendar, Brain, ArrowRight, Star, Users, TrendingUp, 
  CheckCircle, Play, Shield, Globe, Workflow, BarChart3,
  Clock, Mail, Database, GitBranch, Webhook
} from 'lucide-react'
import { AuthForm } from './AuthForm'

export function LandingPage() {
  const [showAuth, setShowAuth] = useState(false)

  if (showAuth) {
    return <AuthForm onBack={() => setShowAuth(false)} />
  }

  const features = [
    {
      icon: Workflow,
      title: 'Visual Workflow Builder',
      description: 'Create complex automations with drag-and-drop simplicity',
      points: [
        'Intuitive visual interface for building workflows',
        'Pre-built templates for common business processes'
      ],
      image: 'https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop'
    },
    {
      icon: Calendar,
      title: 'Smart Calendar Intelligence',
      description: 'Optimize scheduling with predictive booking algorithms',
      points: [
        'AI-powered scheduling optimization for maximum efficiency',
        'Automated booking confirmations and reminder systems'
      ],
      image: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop'
    },
    {
      icon: Brain,
      title: 'AI-Powered Automation',
      description: 'Let AI build and optimize your workflows automatically',
      points: [
        'Natural language workflow creation and editing',
        'Intelligent suggestions for process improvements'
      ],
      image: 'https://images.pexels.com/photos/8386434/pexels-photo-8386434.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop'
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      description: 'Track performance and optimize with real-time insights',
      points: [
        'Real-time performance monitoring and reporting',
        'Predictive analytics for workflow optimization'
      ],
      image: 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop'
    }
  ]

  const integrations = [
    { name: 'Gmail', icon: Mail, color: 'bg-red-500' },
    { name: 'Calendar', icon: Calendar, color: 'bg-blue-500' },
    { name: 'Webhook', icon: Webhook, color: 'bg-green-500' },
    { name: 'Database', icon: Database, color: 'bg-purple-500' },
    { name: 'Conditions', icon: GitBranch, color: 'bg-orange-500' },
    { name: 'Delays', icon: Clock, color: 'bg-indigo-500' }
  ]

  const testimonials = [
    {
      quote: "WorkflowPro transformed our business operations. We've automated 80% of our repetitive tasks.",
      author: "Sarah Chen",
      role: "CEO, TechStart Inc.",
      avatar: "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop"
    },
    {
      quote: "The AI assistant built our entire customer onboarding workflow in minutes.",
      author: "Marcus Rodriguez",
      role: "Operations Director",
      avatar: "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop"
    },
    {
      quote: "Calendar automation saved us 20 hours per week. Our booking conversion increased by 150%.",
      author: "Emily Watson",
      role: "Founder, ConsultPro",
      avatar: "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop"
    }
  ]

  const stats = [
    { number: "10K+", label: "Active Users", icon: Users },
    { number: "500K+", label: "Workflows Created", icon: Zap },
    { number: "99.9%", label: "Uptime", icon: TrendingUp },
    { number: "4.9/5", label: "User Rating", icon: Star }
  ]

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

        <motion.button
          onClick={() => setShowAuth(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg font-medium transition-all flex items-center space-x-2"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </header>

      <div className="relative z-10 px-6 lg:px-12">
        {/* Hero Section */}
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Automate Everything,
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Achieve More
              </span>
            </h2>
            
            <p className="text-xl text-blue-100 mb-8 leading-relaxed max-w-3xl mx-auto">
              The most powerful workflow automation and calendar intelligence platform. 
              Build, deploy, and scale your business processes with AI-powered automation.
            </p>

            <motion.button
              onClick={() => setShowAuth(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 flex items-center space-x-2 mx-auto text-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Start Building Now</span>
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="text-center bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6"
                >
                  <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-6 h-6 text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold text-white">{stat.number}</div>
                  <div className="text-sm text-blue-200">{stat.label}</div>
                </motion.div>
              )
            })}
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:bg-white/10 transition-all group"
                whileHover={{ scale: 1.02, y: -4 }}
              >
                <div className="flex items-start space-x-4 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                    <p className="text-blue-200 text-sm mb-4">{feature.description}</p>
                    <ul className="space-y-2">
                      {feature.points.map((point, pointIndex) => (
                        <li key={pointIndex} className="flex items-start space-x-2 text-sm text-blue-100">
                          <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="rounded-lg overflow-hidden">
                  <img 
                    src={feature.image} 
                    alt={feature.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Integrations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="text-center mb-16"
          >
            <h3 className="text-2xl font-bold text-white mb-8">Powerful Integrations</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {integrations.map((integration, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all group"
                  whileHover={{ scale: 1.05, y: -2 }}
                >
                  <div className={`w-12 h-12 ${integration.color} rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform`}>
                    <integration.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-xs text-blue-200 font-medium">{integration.name}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Testimonials */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="mb-16"
          >
            <h3 className="text-2xl font-bold text-white text-center mb-8">What Our Users Say</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 + index * 0.1 }}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6"
                  whileHover={{ scale: 1.02, y: -2 }}
                >
                  <div className="flex items-start space-x-4">
                    <img 
                      src={testimonial.avatar} 
                      alt={testimonial.author}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-blue-100 italic mb-3">"{testimonial.quote}"</p>
                      <div>
                        <div className="text-white font-semibold text-sm">{testimonial.author}</div>
                        <div className="text-blue-300 text-xs">{testimonial.role}</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="text-center mb-16"
          >
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-12">
              <h3 className="text-3xl font-bold text-white mb-4">
                Ready to Transform Your Business?
              </h3>
              <p className="text-blue-200 mb-8 max-w-2xl mx-auto">
                Join thousands of businesses already automating their workflows with WorkflowPro. 
                Start your journey today and experience the power of AI-driven automation.
              </p>
              <motion.button
                onClick={() => setShowAuth(true)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 flex items-center space-x-2 mx-auto text-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="text-center pb-12"
          >
            <div className="flex items-center justify-center space-x-8 text-sm text-blue-300">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-green-400" />
                <span>SOC 2 Compliant</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span>99.9% Uptime SLA</span>
              </div>
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-blue-400" />
                <span>GDPR Ready</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}