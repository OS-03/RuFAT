import { motion } from 'motion/react';
import { Activity, Brain, Shield, TrendingUp, CheckCircle, Users, Target, Heart } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-100px' },
    transition: { duration: 0.6 }
  };

  const stagger = {
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: { once: true },
    transition: { staggerChildren: 0.2 }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--teal-50)] via-white to-[var(--accent)] -z-10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(13,148,136,0.1),transparent_50%)] -z-10" />
        
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-[var(--teal-600)]/20 mb-6">
                <div className="w-2 h-2 bg-[var(--teal-600)] rounded-full animate-pulse" />
                <span className="text-sm text-[var(--teal-700)]">AI-Powered Health Assessment</span>
              </div>
              
              <h1 className="text-5xl sm:text-6xl lg:text-7xl mb-6 bg-gradient-to-r from-[var(--teal-700)] via-[var(--cyan-600)] to-[var(--blue-600)] bg-clip-text text-transparent leading-tight">
                Predict & Prevent Obesity
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Take control of your health journey with our advanced AI-powered obesity risk assessment tool. 
                Get personalized insights and recommendations in seconds.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  onClick={() => onNavigate('predict')}
                  className="bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white px-8 py-6 text-lg shadow-lg shadow-teal-500/20 hover:shadow-xl hover:shadow-teal-500/30 transition-all"
                >
                  Start Assessment
                </Button>
                <Button
                  onClick={() => onNavigate('about')}
                  variant="outline"
                  className="px-8 py-6 text-lg border-2 border-[var(--teal-600)] text-[var(--teal-700)] hover:bg-[var(--teal-50)]"
                >
                  Learn More
                </Button>
              </div>
              
              <div className="flex items-center gap-8 mt-12">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-5 h-5 text-[var(--teal-600)]" />
                    <span className="text-sm text-gray-500">Trusted by</span>
                  </div>
                  <p className="text-2xl text-gray-800">10,000+ Users</p>
                </div>
                <div className="h-12 w-px bg-gray-300" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="w-5 h-5 text-[var(--teal-600)]" />
                    <span className="text-sm text-gray-500">Accuracy</span>
                  </div>
                  <p className="text-2xl text-gray-800">95%+</p>
                </div>
              </div>
            </motion.div>

            {/* Right Image */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1634144646738-809a0f8897c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZWFsdGh5JTIwbGlmZXN0eWxlJTIwZXhlcmNpc2V8ZW58MXx8fHwxNzYwMjU0Njc2fDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Healthy lifestyle"
                  className="w-full h-[600px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--teal-900)]/20 to-transparent" />
              </div>
              
              {/* Floating Stats Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-6"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-gradient-to-br from-[var(--teal-600)] to-[var(--cyan-600)] p-3 rounded-xl">
                    <Heart className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Health Score</p>
                    <p className="text-2xl text-gray-800">Excellent</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <motion.div {...fadeInUp} className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl mb-4 text-gray-900">
              Why Choose Our Platform?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Advanced AI technology combined with evidence-based health science
            </p>
          </div>

          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {[
              {
                icon: Brain,
                title: 'AI-Powered Analysis',
                description: 'Machine learning algorithms trained on extensive health data for accurate predictions'
              },
              {
                icon: Shield,
                title: 'Privacy First',
                description: 'Your data is anonymized and secured. We never share personal information'
              },
              {
                icon: TrendingUp,
                title: 'Actionable Insights',
                description: 'Get personalized recommendations based on your unique health profile'
              },
              {
                icon: Activity,
                title: 'Comprehensive Assessment',
                description: 'Evaluates multiple factors including lifestyle, diet, and physical activity'
              }
            ].map((feature, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="p-6 h-full hover:shadow-lg transition-shadow border-[var(--border)] bg-gradient-to-br from-white to-[var(--teal-50)]/30">
                  <div className="bg-gradient-to-br from-[var(--teal-600)] to-[var(--cyan-600)] w-14 h-14 rounded-xl flex items-center justify-center mb-4">
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl mb-3 text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--teal-50)] to-[var(--accent)]">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl mb-4 text-gray-900">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get your personalized health assessment in three simple steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Enter Your Information',
                description: 'Provide basic health metrics and lifestyle information through our simple, user-friendly form',
                icon: '📝'
              },
              {
                step: '02',
                title: 'AI Analysis',
                description: 'Our advanced algorithms analyze your data using evidence-based health science and machine learning',
                icon: '🤖'
              },
              {
                step: '03',
                title: 'Get Recommendations',
                description: 'Receive personalized insights, risk assessment, and actionable steps to improve your health',
                icon: '📊'
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
              >
                <Card className="p-8 h-full bg-white hover:shadow-xl transition-all border-2 border-transparent hover:border-[var(--teal-600)]/20 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 text-8xl opacity-5 group-hover:opacity-10 transition-opacity">
                    {item.icon}
                  </div>
                  <div className="text-5xl mb-4 bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] bg-clip-text text-transparent opacity-30">
                    {item.step}
                  </div>
                  <h3 className="text-2xl mb-4 text-gray-900">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{item.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <motion.div {...fadeInUp} className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { value: '95%+', label: 'Accuracy Rate' },
              { value: '10K+', label: 'Users Helped' },
              { value: '50K+', label: 'Assessments Completed' },
              { value: '24/7', label: 'Available' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="text-center"
              >
                <p className="text-5xl mb-2 bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] bg-clip-text text-transparent">
                  {stat.value}
                </p>
                <p className="text-gray-600">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--teal-600)] to-[var(--cyan-600)] relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.1),transparent_50%)]" />
        
        <motion.div
          {...fadeInUp}
          className="max-w-4xl mx-auto text-center relative z-10"
        >
          <h2 className="text-4xl sm:text-5xl mb-6 text-white">
            Ready to Take Control of Your Health?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Start your personalized health assessment today and get actionable insights in minutes
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => onNavigate('predict')}
              className="bg-white text-[var(--teal-700)] hover:bg-gray-50 px-8 py-6 text-lg shadow-xl"
            >
              Start Free Assessment
            </Button>
            <Button
              onClick={() => onNavigate('insights')}
              variant="outline"
              className="border-2 border-white text-white hover:bg-white/10 px-8 py-6 text-lg"
            >
              View Analytics
            </Button>
          </div>

          {/* Disclaimer */}
          <div className="mt-12 pt-8 border-t border-white/20">
            <div className="flex items-start gap-3 text-left max-w-3xl mx-auto bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <Shield className="w-6 h-6 text-white flex-shrink-0 mt-1" />
              <div className="text-sm text-white/90 leading-relaxed">
                <p className="mb-2">
                  <strong>Ethical Disclaimer:</strong> This tool provides educational insights based on AI analysis and should not replace professional medical advice.
                </p>
                <p>
                  <strong>Privacy:</strong> All data is anonymized and stored locally. We do not collect personally identifiable information without explicit consent. 
                  This platform is not designed for storing sensitive medical data or PII. For professional health concerns, please consult a qualified healthcare provider.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
