import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  PieChart, Pie, Cell, ResponsiveContainer 
} from 'recharts';

const API_BASE = '/api';

// Chart colors
const COLORS = {
  CRITICAL: '#dc2626',
  HIGH: '#ea580c',
  MEDIUM: '#ca8a04',
  LOW: '#16a34a',
  MODIFIED: '#0076ce',
  CANCELLED: '#dc2626',
  SUBMITTED_ANYWAY: '#6b7280'
};

function App() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes, eventsRes] = await Promise.all([
        axios.get(`${API_BASE}/stats`),
        axios.get(`${API_BASE}/users`),
        axios.get(`${API_BASE}/events?limit=50`)
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setEvents(eventsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dell-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Dell SecureAI Guard Dashboard...</p>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const riskData = Object.entries(stats.risk_distribution || {}).map(([name, value]) => ({
    name,
    value
  }));

  const platformData = Object.entries(stats.platform_usage || {}).map(([name, value]) => ({
    name,
    value
  }));

  const decisionData = Object.entries(stats.governance_decisions || {}).map(([name, value]) => ({
    name: name.replace('_', ' '),
    value
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-dell-blue to-dell-dark text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                🛡️ Dell SecureAI Guard
              </h1>
              <p className="text-blue-100 mt-1">Enterprise AI Prompt Governance Dashboard</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-blue-100">System Status</div>
              <div className="text-lg font-semibold text-green-300">● Operational</div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard 
            title="Total Events" 
            value={stats.total_events} 
            icon="📊"
            color="blue"
          />
          <MetricCard 
            title="Risky Prompts" 
            value={stats.risky_prompts} 
            icon="⚠️"
            color="orange"
          />
          <MetricCard 
            title="Blocked Prompts" 
            value={stats.blocked_prompts} 
            icon="🚫"
            color="red"
          />
          <MetricCard 
            title="Avg Risk Score" 
            value={stats.avg_risk_score} 
            icon="📈"
            color="green"
            isScore
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Risk Distribution */}
          <ChartCard title="Risk Distribution">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#8884d8'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* AI Platform Usage */}
          <ChartCard title="AI Platform Usage">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={platformData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#0076ce" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Governance Decisions */}
          <ChartCard title="Governance Decisions">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={decisionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#004c8c" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* User Governance Analytics */}
          <ChartCard title="User Governance Analytics">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">User</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Risky Actions</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Avg Score</th>
                  </tr>
                </thead>
                <tbody>
                  {users.slice(0, 5).map((user) => (
                    <tr key={user.username} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{user.username}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.risky_actions > 5 ? 'bg-red-100 text-red-700' : 
                          user.risky_actions > 2 ? 'bg-yellow-100 text-yellow-700' : 
                          'bg-green-100 text-green-700'
                        }`}>
                          {user.risky_actions}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono">{user.avg_risk_score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartCard>
        </div>

        {/* Recent Events */}
        <ChartCard title="Recent Governance Events">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Timestamp</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Platform</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Risk Level</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Score</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Decision</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Categories</th>
                </tr>
              </thead>
              <tbody>
                {events.slice(0, 10).map((event) => (
                  <tr key={event.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(event.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-medium">{event.platform}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        event.risk_level === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                        event.risk_level === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                        event.risk_level === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {event.risk_level}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono">{event.score}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        event.decision === 'CANCEL' ? 'bg-red-100 text-red-700' :
                        event.decision === 'MODIFY' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {event.decision.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {event.categories.slice(0, 2).join(', ')}
                      {event.categories.length > 2 && '...'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </main>
    </div>
  );
}

// Metric Card Component
function MetricCard({ title, value, icon, color, isScore = false }) {
  const colorClasses = {
    blue: 'bg-blue-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
    green: 'bg-green-500'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {isScore ? value : value}
          </p>
        </div>
        <div className={`text-4xl p-3 rounded-full ${colorClasses[color]} bg-opacity-10`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Chart Card Component
function ChartCard({ title, children }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      {children}
    </div>
  );
}

export default App;
