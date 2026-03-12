import { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import Sidebar from './Sidebar';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement, Filler);

function Analytics() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    avgSpending: 0,
    avgFrequency: 0,
    highValueCount: 0,
    churnRiskCount: 0,
    avgQuantumFeature: 0,
    avgSessionDuration: 0
  });

  const fetchData = async () => {
    try {
      const response = await apiService.getLiveData();
      const liveData = response.data?.data || [];
      setData(liveData);
      calculateStats(liveData);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching live data:', err);
      setError('Failed to load live data: ' + err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const calculateStats = (liveData) => {
    if (!liveData || liveData.length === 0) return;

    const totalCustomers = liveData.length;
    const avgSpending = liveData.reduce((sum, item) => sum + (item.spending_score || 0), 0) / totalCustomers;
    const avgFrequency = liveData.reduce((sum, item) => sum + (item.frequency || 0), 0) / totalCustomers;
    const highValueCount = liveData.filter(item => item.behavior_class === 'High Value').length;
    const churnRiskCount = liveData.filter(item => item.behavior_class === 'Churn Risk').length;
    const avgQuantumFeature = liveData.reduce((sum, item) => sum + (item.quantum_feature || 0), 0) / totalCustomers;
    const avgSessionDuration = liveData.reduce((sum, item) => sum + (item.session_duration || 0), 0) / totalCustomers;

    setStats({
      totalCustomers,
      avgSpending: avgSpending.toFixed(2),
      avgFrequency: avgFrequency.toFixed(2),
      highValueCount,
      churnRiskCount,
      avgQuantumFeature: avgQuantumFeature.toFixed(4),
      avgSessionDuration: avgSessionDuration.toFixed(2)
    });
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: { color: '#e5e7eb' }
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(75, 85, 99, 0.2)' },
        ticks: { color: '#9ca3af' }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#9ca3af' }
      }
    }
  };

  // Chart Data
  const behaviorChartData = {
    labels: ['High Value', 'Regular', 'Churn Risk', 'New Customer'],
    datasets: [{
      data: [
        data.filter(item => item.behavior_class === 'High Value').length,
        data.filter(item => item.behavior_class === 'Regular').length,
        data.filter(item => item.behavior_class === 'Churn Risk').length,
        data.filter(item => item.behavior_class === 'New Customer').length
      ],
      backgroundColor: ['#10B981', '#3B82F6', '#EF4444', '#F59E0B'],
      borderWidth: 2,
    }],
  };

  const quantumTrendData = {
    labels: data.length > 0 ? data.map((item, index) => `CUST_${index + 1}`) : ['No Data'],
    datasets: [{
      label: 'Quantum Feature',
      data: data.length > 0 ? data.map(item => item.quantum_feature || 0) : [0],
      borderColor: '#8B5CF6',
      backgroundColor: 'rgba(139, 92, 246, 0.2)',
      fill: true,
      tension: 0.4,
    }],
  };

  const spendingChartData = {
    labels: ['0-20', '21-40', '41-60', '61-80', '81-100'],
    datasets: [{
      label: 'Customer Count',
      data: [
        data.filter(item => item.spending_score <= 20).length,
        data.filter(item => item.spending_score > 20 && item.spending_score <= 40).length,
        data.filter(item => item.spending_score > 40 && item.spending_score <= 60).length,
        data.filter(item => item.spending_score > 60 && item.spending_score <= 80).length,
        data.filter(item => item.spending_score > 80).length,
      ],
      backgroundColor: '#3B82F6',
      borderRadius: 4,
    }],
  };

  const frequencyChartData = {
    labels: ['1-10', '11-20', '21-30', '31-40', '41-50'],
    datasets: [{
      label: 'Customer Count',
      data: [
        data.filter(item => item.frequency <= 10).length,
        data.filter(item => item.frequency > 10 && item.frequency <= 20).length,
        data.filter(item => item.frequency > 20 && item.frequency <= 30).length,
        data.filter(item => item.frequency > 30 && item.frequency <= 40).length,
        data.filter(item => item.frequency > 40).length,
      ],
      backgroundColor: '#10B981',
      borderRadius: 4,
    }],
  };

  const productChartData = {
    labels: ['Electronics', 'Clothing', 'Home Goods', 'Books', 'Toys'],
    datasets: [{
      data: [
        data.filter(item => item.product_category === 'Electronics').length,
        data.filter(item => item.product_category === 'Clothing').length,
        data.filter(item => item.product_category === 'Home Goods').length,
        data.filter(item => item.product_category === 'Books').length,
        data.filter(item => item.product_category === 'Toys').length,
      ],
      backgroundColor: ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'],
      borderWidth: 2,
    }],
  };

  const sessionChartData = {
    labels: data.length > 0 ? data.map((item, index) => `CUST_${index + 1}`) : ['No Data'],
    datasets: [{
      label: 'Session Duration (min)',
      data: data.length > 0 ? data.map(item => item.session_duration || 0) : [0],
      borderColor: '#F59E0B',
      backgroundColor: 'rgba(245, 158, 11, 0.2)',
      fill: true,
      tension: 0.4,
    }],
  };

  const ageChartData = {
    labels: ['18-25', '26-35', '36-45', '46-55', '56-70'],
    datasets: [{
      label: 'Customer Count',
      data: [
        data.filter(item => item.age >= 18 && item.age <= 25).length,
        data.filter(item => item.age > 25 && item.age <= 35).length,
        data.filter(item => item.age > 35 && item.age <= 45).length,
        data.filter(item => item.age > 45 && item.age <= 55).length,
        data.filter(item => item.age > 55).length,
      ],
      backgroundColor: '#8B5CF6',
      borderRadius: 4,
    }],
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-900">
        <Sidebar />
        <div className="flex-1 ml-64 p-6 flex items-center justify-center">
          <p className="text-gray-400 text-xl">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-900">
      <Sidebar />
      <div className="flex-1 ml-64 p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">📊 Quantum Analytics Insights</h1>
          <p className="text-gray-400">Detailed analysis of customer behavior patterns and quantum predictions</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <h3 className="text-gray-400 text-sm">Total Customers</h3>
            <p className="text-2xl font-bold text-white">{stats.totalCustomers}</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <h3 className="text-gray-400 text-sm">High Value Customers</h3>
            <p className="text-2xl font-bold text-green-400">{stats.highValueCount}</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <h3 className="text-gray-400 text-sm">Churn Risk Customers</h3>
            <p className="text-2xl font-bold text-red-400">{stats.churnRiskCount}</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <h3 className="text-gray-400 text-sm">Avg Quantum Feature</h3>
            <p className="text-2xl font-bold text-purple-400">{stats.avgQuantumFeature}</p>
          </div>
        </div>

        {/* Chart 1: Customer Behavior Distribution */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">📊 Chart 1: Customer Behavior Distribution</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Text Analysis */}
            <div>
              <h3 className="text-lg font-bold text-blue-400 mb-2">🔍 What This Chart Shows:</h3>
              <p className="text-gray-300 mb-3">
                This pie chart displays the distribution of customers across different behavior categories:
                <strong> High Value</strong>, <strong>Regular</strong>, <strong>Churn Risk</strong>, and <strong>New Customer</strong>.
                The Quantum Neural Network (QNN) classifies customers based on their behavioral patterns,
                spending history, and engagement metrics.
              </p>
              
              <h3 className="text-lg font-bold text-green-400 mb-2">📈 Analytical Result:</h3>
              <p className="text-gray-300 mb-3">
                <strong>Current Insight:</strong> {stats.highValueCount} customers are classified as <strong>High Value</strong>,
                indicating strong revenue potential. {stats.churnRiskCount} customers show <strong>Churn Risk</strong>,
                requiring immediate retention strategies. This distribution helps identify which customer segments
                need attention and which are performing well.
              </p>
              
              <h3 className="text-lg font-bold text-purple-400 mb-2">🤖 Quantum Prediction:</h3>
              <p className="text-gray-300">
                <strong>QNN Classification:</strong> The Quantum Neural Network has analyzed behavioral patterns and identified
                that customers with high spending scores and frequency are more likely to remain loyal.
                <strong> Recommendation:</strong> Focus retention efforts on Churn Risk segment with personalized offers
                and loyalty programs to prevent customer loss.
              </p>
            </div>
            
            {/* Right: Chart */}
            <div className="bg-gray-900 p-4 rounded-lg">
              <div className="h-64">
                <Pie data={behaviorChartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Chart 2: Quantum Feature Trend */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">📊 Chart 2: Quantum Feature Trend</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Text Analysis */}
            <div>
              <h3 className="text-lg font-bold text-blue-400 mb-2">🔍 What This Chart Shows:</h3>
              <p className="text-gray-300 mb-3">
                This line chart visualizes the <strong>Quantum Feature</strong> values extracted by the Quantum Neural Network
                for each customer. The quantum feature represents a high-dimensional embedding of customer behavior,
                processed through quantum gates (RX, RY, RZ rotations and CNOT entanglement).
              </p>
              
              <h3 className="text-lg font-bold text-green-400 mb-2">📈 Analytical Result:</h3>
              <p className="text-gray-300 mb-3">
                <strong>Current Insight:</strong> The average quantum feature value is <strong>{stats.avgQuantumFeature}</strong>.
                Values above 0.5 indicate <strong>High Quantum Potential</strong> customers with strong behavioral patterns.
                Values below 0.5 suggest <strong>Standard Quantum Profile</strong> customers. This metric helps
                prioritize customers for premium services and targeted marketing.
              </p>
              
              <h3 className="text-lg font-bold text-purple-400 mb-2">🤖 Quantum Prediction:</h3>
              <p className="text-gray-300">
                <strong>QNN Classification:</strong> The quantum circuit has processed customer data through quantum gates
                to extract non-linear patterns that traditional ML might miss.
                <strong> Recommendation:</strong> Customers with high quantum features should be prioritized for premium services
                and exclusive offers to maximize lifetime value.
              </p>
            </div>
            
            {/* Right: Chart */}
            <div className="bg-gray-900 p-4 rounded-lg">
              <div className="h-64">
                <Line data={quantumTrendData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Chart 3: Spending Score Distribution */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">📊 Chart 3: Spending Score Distribution</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Text Analysis */}
            <div>
              <h3 className="text-lg font-bold text-blue-400 mb-2">🔍 What This Chart Shows:</h3>
              <p className="text-gray-300 mb-3">
                This bar chart shows the distribution of customers across spending score ranges:
                <strong> 0-20</strong>, <strong>21-40</strong>, <strong>41-60</strong>, <strong>61-80</strong>, and <strong>81-100</strong>.
                Spending score is a key metric that indicates customer purchasing power and willingness to spend.
              </p>
              
              <h3 className="text-lg font-bold text-green-400 mb-2">📈 Analytical Result:</h3>
              <p className="text-gray-300 mb-3">
                <strong>Current Insight:</strong> The average spending score is <strong>{stats.avgSpending}</strong>.
                Higher spending scores correlate with <strong>High Value</strong> customer classification and lower churn risk.
                This distribution reveals which spending segments are most prevalent in your customer base.
              </p>
              
              <h3 className="text-lg font-bold text-purple-400 mb-2">🤖 Quantum Prediction:</h3>
              <p className="text-gray-300">
                <strong>QNN Classification:</strong> Spending behavior is a key feature in the quantum circuit.
                <strong> Recommendation:</strong> Target customers in the 61-100 range with premium products and loyalty programs
                to maximize revenue from high-value segments.
              </p>
            </div>
            
            {/* Right: Chart */}
            <div className="bg-gray-900 p-4 rounded-lg">
              <div className="h-64">
                <Bar data={spendingChartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Chart 4: Frequency Distribution */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">📊 Chart 4: Frequency Distribution</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Text Analysis */}
            <div>
              <h3 className="text-lg font-bold text-blue-400 mb-2">🔍 What This Chart Shows:</h3>
              <p className="text-gray-300 mb-3">
                This bar chart displays the distribution of customer purchase frequency across ranges:
                <strong> 1-10</strong>, <strong>11-20</strong>, <strong>21-30</strong>, <strong>31-40</strong>, and <strong>41-50</strong> transactions.
                Frequency indicates customer engagement and brand loyalty over time.
              </p>
              
              <h3 className="text-lg font-bold text-green-400 mb-2">📈 Analytical Result:</h3>
              <p className="text-gray-300 mb-3">
                <strong>Current Insight:</strong> The average frequency is <strong>{stats.avgFrequency}</strong> transactions.
                Higher frequency indicates <strong>Customer Engagement</strong> and <strong>Brand Loyalty</strong>.
                Low frequency customers may need reactivation campaigns to increase their purchase behavior.
              </p>
              
              <h3 className="text-lg font-bold text-purple-400 mb-2">🤖 Quantum Prediction:</h3>
              <p className="text-gray-300">
                <strong>QNN Classification:</strong> Frequency patterns are processed through quantum entanglement gates.
                <strong> Recommendation:</strong> Engage low-frequency customers (1-10) with reactivation campaigns
                and personalized offers to increase their purchase frequency.
              </p>
            </div>
            
            {/* Right: Chart */}
            <div className="bg-gray-900 p-4 rounded-lg">
              <div className="h-64">
                <Bar data={frequencyChartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Chart 5: Product Category Distribution */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">📊 Chart 5: Product Category Distribution</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Text Analysis */}
            <div>
              <h3 className="text-lg font-bold text-blue-400 mb-2">🔍 What This Chart Shows:</h3>
              <p className="text-gray-300 mb-3">
                This doughnut chart shows the distribution of customers across product categories:
                <strong> Electronics</strong>, <strong> Clothing</strong>, <strong> Home Goods</strong>, <strong> Books</strong>, and <strong> Toys</strong>.
                This reveals customer preferences and market demand patterns across different product segments.
              </p>
              
              <h3 className="text-lg font-bold text-green-400 mb-2">📈 Analytical Result:</h3>
              <p className="text-gray-300 mb-3">
                <strong>Current Insight:</strong> This reveals <strong>Customer Preferences</strong> and <strong>Market Demand</strong> patterns.
                Dominant categories indicate high revenue potential and should be prioritized in marketing campaigns.
                Understanding category preferences helps in inventory planning and product recommendations.
              </p>
              
              <h3 className="text-lg font-bold text-purple-400 mb-2">🤖 Quantum Prediction:</h3>
              <p className="text-gray-300">
                <strong>QNN Classification:</strong> Product preferences are encoded in quantum states.
                <strong> Recommendation:</strong> Cross-sell products from dominant categories to customers in related segments
                to increase average order value and customer lifetime value.
              </p>
            </div>
            
            {/* Right: Chart */}
            <div className="bg-gray-900 p-4 rounded-lg">
              <div className="h-64">
                <Doughnut data={productChartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Chart 6: Session Duration Trend */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">📊 Chart 6: Session Duration Trend</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Text Analysis */}
            <div>
              <h3 className="text-lg font-bold text-blue-400 mb-2">🔍 What This Chart Shows:</h3>
              <p className="text-gray-300 mb-3">
                This line chart visualizes the <strong>Session Duration</strong> (in minutes) for each customer.
                Longer sessions indicate higher <strong>Engagement</strong> and <strong>Interest</strong> in your products or services.
                Session duration is a key indicator of customer experience quality.
              </p>
              
              <h3 className="text-lg font-bold text-green-400 mb-2">📈 Analytical Result:</h3>
              <p className="text-gray-300 mb-3">
                <strong>Current Insight:</strong> The average session duration is <strong>{stats.avgSessionDuration} minutes</strong>.
                Sessions longer than 60 minutes indicate <strong>High Engagement</strong> and potential for conversion.
                Short sessions may indicate poor user experience or lack of interest in the platform.
              </p>
              
              <h3 className="text-lg font-bold text-purple-400 mb-2">🤖 Quantum Prediction:</h3>
              <p className="text-gray-300">
                <strong>QNN Classification:</strong> Session duration patterns are processed through quantum gates.
                <strong> Recommendation:</strong> Target long-session customers with premium offers and upsell opportunities
                to maximize revenue from highly engaged users.
              </p>
            </div>
            
            {/* Right: Chart */}
            <div className="bg-gray-900 p-4 rounded-lg">
              <div className="h-64">
                <Line data={sessionChartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Chart 7: Age Distribution */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">📊 Chart 7: Age Distribution</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Text Analysis */}
            <div>
              <h3 className="text-lg font-bold text-blue-400 mb-2">🔍 What This Chart Shows:</h3>
              <p className="text-gray-300 mb-3">
                This bar chart displays the distribution of customers across age groups:
                <strong> 18-25</strong>, <strong>26-35</strong>, <strong>36-45</strong>, <strong>46-55</strong>, and <strong>56-70</strong>.
                Age is a critical demographic factor that influences purchasing behavior and product preferences.
              </p>
              
              <h3 className="text-lg font-bold text-green-400 mb-2">📈 Analytical Result:</h3>
              <p className="text-gray-300 mb-3">
                <strong>Current Insight:</strong> This reveals the <strong>Demographic Profile</strong> of your customer base.
                Different age groups show distinct spending behaviors and product preferences.
                Understanding age distribution helps in tailoring marketing messages and product offerings.
              </p>
              
              <h3 className="text-lg font-bold text-purple-400 mb-2">🤖 Quantum Prediction:</h3>
              <p className="text-gray-300">
                <strong>QNN Classification:</strong> Age is a critical feature in the quantum circuit for behavioral modeling.
                <strong> Recommendation:</strong> Tailor marketing campaigns to specific age demographics (e.g., Gen Z vs. Millennials)
                to improve conversion rates and customer satisfaction.
              </p>
            </div>
            
            {/* Right: Chart */}
            <div className="bg-gray-900 p-4 rounded-lg">
              <div className="h-64">
                <Bar data={ageChartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Overall Quantum Summary */}
        <div className="bg-gradient-to-r from-purple-900 to-blue-900 p-6 rounded-lg border border-purple-700 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">🚀 Overall Quantum Analysis Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-bold text-green-400 mb-2">✅ Key Strengths</h3>
              <ul className="list-disc list-inside text-gray-300 space-y-1">
                <li>High Value Customer Retention Potential</li>
                <li>Strong Quantum Feature Correlation</li>
                <li>Diverse Product Category Engagement</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold text-red-400 mb-2">⚠️ Areas for Improvement</h3>
              <ul className="list-disc list-inside text-gray-300 space-y-1">
                <li>Churn Risk Mitigation Strategies</li>
                <li>Low Frequency Customer Reactivation</li>
                <li>Age Group Targeting Optimization</li>
              </ul>
            </div>
          </div>
          <div className="mt-4 p-4 bg-gray-900 rounded-lg">
            <p className="text-gray-300 italic">
              <strong>Quantum AI Insight:</strong> The Quantum Neural Network has processed {stats.totalCustomers} customer records
              and identified {stats.highValueCount} high-value opportunities.
              <strong> Action Required:</strong> Implement personalized retention campaigns for the Churn Risk segment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;