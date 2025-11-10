import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, MapPin, Phone, Send, CheckCircle, MessageSquare, Globe } from 'lucide-react';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate form submission
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 3000);
  };

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--teal-50)] via-white to-[var(--accent)]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl sm:text-6xl mb-6 bg-gradient-to-r from-[var(--teal-700)] to-[var(--cyan-600)] bg-clip-text text-transparent">
            Get in Touch
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Have questions, feedback, or need support? We're here to help you on your health journey.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {/* Contact Info Cards */}
          <motion.div {...fadeInUp}>
            <Card className="p-6 h-full bg-white hover:shadow-lg transition-all border-2 border-[var(--teal-600)]/20">
              <div className="bg-gradient-to-br from-[var(--teal-600)] to-[var(--cyan-600)] w-14 h-14 rounded-xl flex items-center justify-center mb-4">
                <Mail className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl mb-2 text-gray-900">Email Us</h3>
              <p className="text-gray-600 mb-3">Send us an email anytime</p>
              <a href="mailto:support@obesitypredictor.com" className="text-[var(--teal-600)] hover:text-[var(--teal-700)]">
                support@obesitypredictor.com
              </a>
            </Card>
          </motion.div>

          <motion.div {...fadeInUp} transition={{ delay: 0.1 }}>
            <Card className="p-6 h-full bg-white hover:shadow-lg transition-all border-2 border-[var(--cyan-600)]/20">
              <div className="bg-gradient-to-br from-[var(--cyan-600)] to-[var(--blue-600)] w-14 h-14 rounded-xl flex items-center justify-center mb-4">
                <MessageSquare className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl mb-2 text-gray-900">Live Chat</h3>
              <p className="text-gray-600 mb-3">Chat with our support team</p>
              <button className="text-[var(--cyan-600)] hover:text-[var(--cyan-700)]">
                Start a conversation
              </button>
            </Card>
          </motion.div>

          <motion.div {...fadeInUp} transition={{ delay: 0.2 }}>
            <Card className="p-6 h-full bg-white hover:shadow-lg transition-all border-2 border-[var(--blue-600)]/20">
              <div className="bg-gradient-to-br from-[var(--blue-600)] to-purple-600 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
                <Globe className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl mb-2 text-gray-900">Social Media</h3>
              <p className="text-gray-600 mb-3">Follow us for updates</p>
              <div className="flex gap-3">
                <a href="#" className="text-[var(--blue-600)] hover:text-[var(--blue-700)]">Twitter</a>
                <span className="text-gray-300">|</span>
                <a href="#" className="text-[var(--blue-600)] hover:text-[var(--blue-700)]">LinkedIn</a>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Contact Form and Image */}
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="p-8 bg-white shadow-xl border-2 border-[var(--teal-600)]/20">
              <h2 className="text-3xl mb-6 text-gray-900">Send us a Message</h2>
              
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <div className="bg-gradient-to-br from-green-500 to-emerald-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl mb-2 text-gray-900">Message Sent!</h3>
                  <p className="text-gray-600">
                    Thank you for contacting us. We'll get back to you within 24 hours.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      required
                      placeholder="John Doe"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      required
                      placeholder="john@example.com"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                      id="subject"
                      type="text"
                      value={formData.subject}
                      onChange={(e) => handleChange('subject', e.target.value)}
                      required
                      placeholder="How can we help you?"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="message">Message *</Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      required
                      placeholder="Tell us more about your inquiry..."
                      rows={6}
                      className="mt-2"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white py-6"
                  >
                    <Send className="w-5 h-5 mr-2" />
                    Send Message
                  </Button>

                  <p className="text-sm text-gray-500 text-center">
                    By submitting this form, you agree to our privacy policy and terms of service.
                  </p>
                </form>
              )}
            </Card>
          </motion.div>

          {/* Image and Additional Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-8"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1758691463606-1493d79cc577?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N0b3IlMjBjb25zdWx0YXRpb24lMjBoZWFsdGhjYXJlfGVufDF8fHx8MTc2MDE5NTk1MXww&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Healthcare consultation"
                className="w-full h-[400px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--teal-900)]/50 to-transparent" />
            </div>

            <Card className="p-8 bg-gradient-to-br from-[var(--teal-50)] to-white border-2 border-[var(--teal-600)]/20">
              <h3 className="text-2xl mb-6 text-gray-900">Frequently Asked Questions</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="mb-2 text-gray-900">How accurate is the obesity prediction?</h4>
                  <p className="text-gray-600 text-sm">
                    Our AI model has been trained on extensive health datasets and achieves 95%+ accuracy. However, 
                    it should be used as guidance alongside professional medical advice.
                  </p>
                </div>
                <div>
                  <h4 className="mb-2 text-gray-900">Is my data secure?</h4>
                  <p className="text-gray-600 text-sm">
                    Yes! All data is anonymized and stored locally on your device. We do not collect personally 
                    identifiable information without explicit consent.
                  </p>
                </div>
                <div>
                  <h4 className="mb-2 text-gray-900">Is this a medical device?</h4>
                  <p className="text-gray-600 text-sm">
                    No, this is an educational tool for informational purposes only. It is not a substitute for 
                    professional medical advice, diagnosis, or treatment.
                  </p>
                </div>
                <div>
                  <h4 className="mb-2 text-gray-900">How often should I use this tool?</h4>
                  <p className="text-gray-600 text-sm">
                    You can use the tool as often as you like to track changes in your health profile. We recommend 
                    monthly assessments to monitor progress.
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Support Hours */}
        <motion.div
          {...fadeInUp}
          className="mt-12 text-center"
        >
          <Card className="p-8 bg-white border-2 border-[var(--teal-600)]/20 inline-block">
            <h3 className="text-xl mb-4 text-gray-900">Support Hours</h3>
            <div className="grid sm:grid-cols-3 gap-6 text-sm">
              <div>
                <p className="text-gray-600 mb-1">Monday - Friday</p>
                <p className="text-gray-900">9:00 AM - 6:00 PM EST</p>
              </div>
              <div>
                <p className="text-gray-600 mb-1">Saturday</p>
                <p className="text-gray-900">10:00 AM - 4:00 PM EST</p>
              </div>
              <div>
                <p className="text-gray-600 mb-1">Sunday</p>
                <p className="text-gray-900">Closed</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
