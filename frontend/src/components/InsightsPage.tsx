import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Users, Activity, BarChart3, Loader2, AlertCircle } from 'lucide-react';
import { Card } from './ui/card';
import { getAnalytics, type AnalyticsData } from '../utils/mockApi';
import type { User } from '../utils/auth';

interface InsightsPageProps {
  user?: User;
}

export function InsightsPage({ user }: InsightsPageProps) {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, [user]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await getAnalytics(user?.id);
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = [
    'var(--teal-600)',
    'var(--cyan-600)',
    'var(--blue-600)',
    '#8b5cf6',
    '#ec4899'
  ];

  const RISK_COLORS: Record<string, string> = {
    'Low': '#10b981',
    'Moderate': '#f59e0b',
    'High': '#f97316',
    'Very High': '#ef4444',
    'Extreme': '#dc2626'
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--teal-50)] via-white to-[var(--accent)] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[var(--teal-600)] animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics || analytics.totalPredictions === 0) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--teal-50)] via-white to-[var(--accent)]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="p-12 text-center bg-white shadow-xl">
              <div className="bg-gradient-to-br from-[var(--teal-600)] to-[var(--cyan-600)] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl mb-4 text-gray-900">No Data Available</h2>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Complete at least one health assessment to view analytics and insights about prediction trends.
              </p>
              <a
                href="#predict"
                className="inline-block px-6 py-3 bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white rounded-lg transition-all"
              >
                Start Assessment
              </a>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--teal-50)] via-white to-[var(--accent)]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl sm:text-5xl mb-4 bg-gradient-to-r from-[var(--teal-700)] to-[var(--cyan-600)] bg-clip-text text-transparent">
            Health Insights & Analytics
          </h1>
          <p className="text-xl text-gray-600">
            Comprehensive analysis of health assessments and trends
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6 bg-white hover:shadow-lg transition-shadow border-2 border-[var(--teal-600)]/20">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-gradient-to-br from-[var(--teal-600)] to-[var(--cyan-600)] w-12 h-12 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-sm text-gray-600 mb-1">Total Assessments</p>
              <p className="text-3xl text-gray-900">{analytics.totalPredictions}</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 bg-white hover:shadow-lg transition-shadow border-2 border-[var(--cyan-600)]/20">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-gradient-to-br from-[var(--cyan-600)] to-[var(--blue-600)] w-12 h-12 rounded-xl flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">Average BMI</p>
              <p className="text-3xl text-gray-900">{analytics.avgBMI}</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-6 bg-white hover:shadow-lg transition-shadow border-2 border-[var(--blue-600)]/20">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-gradient-to-br from-[var(--blue-600)] to-[var(--teal-600)] w-12 h-12 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">Most Common Category</p>
              <p className="text-lg text-gray-900">
                {analytics.categoryDistribution.length > 0
                  ? analytics.categoryDistribution.reduce((max, cat) => 
                      cat.value > max.value ? cat : max
                    ).name
                  : 'N/A'}
              </p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="p-6 bg-white hover:shadow-lg transition-shadow border-2 border-yellow-500/20">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-gradient-to-br from-yellow-500 to-orange-500 w-12 h-12 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">High Risk Cases</p>
              <p className="text-3xl text-gray-900">
                {analytics.riskDistribution
                  .filter(r => r.name === 'High' || r.name === 'Very High' || r.name === 'Extreme')
                  .reduce((sum, r) => sum + r.value, 0)}
              </p>
            </Card>
          </motion.div>
        </div>

        {/* Charts Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Category Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="p-6 bg-white shadow-xl border-2 border-[var(--teal-600)]/20">
              <h3 className="text-xl mb-6 text-gray-900">Category Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.categoryDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {analytics.categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>

          {/* Risk Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="p-6 bg-white shadow-xl border-2 border-[var(--cyan-600)]/20">
              <h3 className="text-xl mb-6 text-gray-900">Risk Level Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.riskDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {analytics.riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={RISK_COLORS[entry.name] || COLORS[0]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>

          {/* Weekly Trend */}
          {analytics.weeklyTrend.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="lg:col-span-2"
            >
              <Card className="p-6 bg-white shadow-xl border-2 border-[var(--blue-600)]/20">
                <h3 className="text-xl mb-6 text-gray-900">Weekly Assessment Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics.weeklyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="var(--teal-600)"
                      strokeWidth={3}
                      dot={{ fill: 'var(--teal-600)', r: 5 }}
                      activeDot={{ r: 8 }}
                      name="Assessments"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-8"
        >
          <Card className="p-8 bg-gradient-to-br from-[var(--teal-50)] to-white border-2 border-[var(--teal-600)]/20">
            <h3 className="text-2xl mb-6 text-gray-900">Key Insights</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="bg-[var(--teal-600)] w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="mb-2 text-gray-900">Assessment Activity</p>
                  <p className="text-sm text-gray-600">
                    {analytics.totalPredictions} total assessments have been completed, helping users understand their health status.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-[var(--cyan-600)] w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="mb-2 text-gray-900">Average BMI Status</p>
                  <p className="text-sm text-gray-600">
                    The average BMI across all assessments is {analytics.avgBMI}, which falls in the{' '}
                    {analytics.avgBMI < 18.5 ? 'underweight' :
                     analytics.avgBMI < 25 ? 'normal weight' :
                     analytics.avgBMI < 30 ? 'overweight' : 'obesity'} range.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-[var(--blue-600)] w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="mb-2 text-gray-900">Risk Distribution</p>
                  <p className="text-sm text-gray-600">
                    {analytics.riskDistribution.find(r => r.name === 'Low')?.value || 0} users are at low risk, while{' '}
                    {analytics.riskDistribution.filter(r => ['High', 'Very High', 'Extreme'].includes(r.name))
                      .reduce((sum, r) => sum + r.value, 0)} users are at elevated risk levels.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-purple-600 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="mb-2 text-gray-900">Population Health</p>
                  <p className="text-sm text-gray-600">
                    Data shows diverse health profiles across the user base, emphasizing the importance of personalized health recommendations.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
