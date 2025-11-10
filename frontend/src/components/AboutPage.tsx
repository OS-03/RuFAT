import { motion } from 'motion/react';
import { Brain, Target, Shield, Heart, Users, Award, TrendingUp, Activity } from 'lucide-react';
import { Card } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function AboutPage() {
  const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-100px' },
    transition: { duration: 0.6 }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl sm:text-6xl mb-6 bg-gradient-to-r from-[var(--teal-700)] to-[var(--cyan-600)] bg-clip-text text-transparent">
            About Obesity Predictor
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Empowering individuals to take control of their health through AI-powered insights and personalized recommendations
          </p>
        </motion.div>

        {/* Mission Section */}
        <motion.div {...fadeInUp} className="mb-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-[var(--teal-50)] px-4 py-2 rounded-full border border-[var(--teal-600)]/20 mb-6">
                <Target className="w-5 h-5 text-[var(--teal-600)]" />
                <span className="text-sm text-[var(--teal-700)]">Our Mission</span>
              </div>
              
              <h2 className="text-4xl mb-6 text-gray-900">
                Preventing Obesity Through Technology
              </h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                Obesity is a growing global health concern affecting millions of people worldwide. Our platform leverages 
                advanced machine learning algorithms to help individuals understand their obesity risk and take proactive steps 
                toward a healthier lifestyle.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                We believe that early detection and personalized recommendations can make a significant difference in preventing 
                obesity-related health complications. Our tool is designed to be accessible, accurate, and actionable.
              </p>
            </div>

            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1758574437877-68a1ec5fafc3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWRpY2FsJTIwaGVhbHRoJTIwdGVjaG5vbG9neXxlbnwxfHx8fDE3NjAyNTQ2NzZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Health technology"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--teal-900)]/30 to-transparent" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* How It Works Section */}
        <motion.div {...fadeInUp} className="mb-20 bg-gradient-to-br from-[var(--teal-50)] to-[var(--accent)] rounded-3xl p-12">
          <div className="text-center mb-12">
            <h2 className="text-4xl mb-4 text-gray-900">
              How Our AI Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Evidence-based algorithms powered by machine learning
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: 'Machine Learning',
                description: 'Our AI model is trained on extensive health datasets, incorporating factors like BMI, lifestyle habits, family history, and physical activity patterns.'
              },
              {
                icon: Activity,
                title: 'Multi-Factor Analysis',
                description: 'We analyze 15+ health and lifestyle parameters to provide a comprehensive assessment of obesity risk, going beyond simple BMI calculations.'
              },
              {
                icon: TrendingUp,
                title: 'Personalized Insights',
                description: 'Each assessment generates tailored recommendations based on your unique health profile, helping you make informed decisions.'
              }
            ].map((item, index) => (
              <Card key={index} className="p-6 bg-white hover:shadow-xl transition-all">
                <div className="bg-gradient-to-br from-[var(--teal-600)] to-[var(--cyan-600)] w-14 h-14 rounded-xl flex items-center justify-center mb-4">
                  <item.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl mb-3 text-gray-900">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Core Values */}
        <motion.div {...fadeInUp} className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl mb-4 text-gray-900">
              Our Core Values
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Shield,
                title: 'Privacy First',
                description: 'All data is anonymized and secured. We never share personal information without consent.',
                color: 'from-[var(--teal-600)] to-[var(--cyan-600)]'
              },
              {
                icon: Heart,
                title: 'User-Centric',
                description: 'Designed with users in mind, focusing on accessibility and ease of use for everyone.',
                color: 'from-[var(--cyan-600)] to-[var(--blue-600)]'
              },
              {
                icon: Award,
                title: 'Accuracy',
                description: 'Evidence-based algorithms with 95%+ accuracy rate, validated against medical standards.',
                color: 'from-[var(--blue-600)] to-purple-600'
              },
              {
                icon: Users,
                title: 'Inclusive',
                description: 'Accessible to everyone regardless of background, promoting equitable health awareness.',
                color: 'from-purple-600 to-pink-600'
              }
            ].map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <Card className="p-6 h-full hover:shadow-lg transition-all border-2 border-transparent hover:border-[var(--teal-600)]/20">
                  <div className={`bg-gradient-to-br ${value.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                    <value.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl mb-3 text-gray-900">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Disclaimer Section */}
        <motion.div {...fadeInUp}>
          <Card className="p-8 bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-500/20">
            <div className="flex items-start gap-4">
              <div className="bg-yellow-500 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl mb-4 text-gray-900">Important Medical Disclaimer</h3>
                <div className="space-y-3 text-gray-700">
                  <p>
                    <strong>Not a Medical Device:</strong> This tool is designed for educational and informational purposes only. 
                    It is not a substitute for professional medical advice, diagnosis, or treatment.
                  </p>
                  <p>
                    <strong>Consult Healthcare Professionals:</strong> Always seek the advice of your physician or other qualified 
                    health provider with any questions you may have regarding a medical condition or health concerns.
                  </p>
                  <p>
                    <strong>Privacy & Data:</strong> We prioritize your privacy. All assessments are anonymized and stored locally. 
                    This platform is not designed for collecting personally identifiable information (PII) or storing sensitive 
                    medical data without explicit consent.
                  </p>
                  <p>
                    <strong>Accuracy Limitations:</strong> While our AI model has been trained on extensive datasets, no prediction 
                    system is 100% accurate. Results should be used as guidance, not absolute determinations.
                  </p>
                  <p>
                    <strong>Emergency Situations:</strong> If you are experiencing a medical emergency, call emergency services 
                    immediately. Do not rely on this tool for urgent medical decisions.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          {...fadeInUp}
          className="mt-20 text-center bg-gradient-to-br from-[var(--teal-600)] to-[var(--cyan-600)] rounded-3xl p-12 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.1),transparent_50%)]" />
          <div className="relative z-10">
            <h2 className="text-4xl mb-4 text-white">
              Ready to Start Your Health Journey?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Get your personalized obesity risk assessment and actionable recommendations today
            </p>
            <a
              href="#predict"
              className="inline-block px-8 py-4 bg-white text-[var(--teal-700)] rounded-lg hover:bg-gray-50 transition-all shadow-xl"
            >
              Start Free Assessment
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
