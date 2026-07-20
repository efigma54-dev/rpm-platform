import React, { useState, useEffect, useRef } from 'react';
import { Heart, Brain, TrendingUp, CheckCircle, Zap, Shield, Clock, Users } from 'lucide-react';
import { formatHeartRate, formatPercentage, formatTime } from '@/utils/formatting';

interface DashboardMetrics {
  patientsMonitored: number;
  alertsPrevented: number;
  responseTime: number;
  accuracy: number;
  heartRate: number;
  oxygenLevel: number;
  bloodPressure: { systolic: number; diastolic: number };
  aiPredictions: number;
  systemHealth: number;
}

const InteractiveHealthDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    patientsMonitored: 1247,
    alertsPrevented: 89,
    responseTime: 2.3,
    accuracy: 99.7,
    heartRate: 72,
    oxygenLevel: 98,
    bloodPressure: { systolic: 120, diastolic: 80 },
    aiPredictions: 156,
    systemHealth: 98
  });

  const [activeWidget, setActiveWidget] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        patientsMonitored: prev.patientsMonitored + Math.floor(Math.random() * 3),
        alertsPrevented: prev.alertsPrevented + (Math.random() > 0.8 ? 1 : 0),
        responseTime: Math.max(1.5, Math.min(5, prev.responseTime + (Math.random() - 0.5) * 0.3)),
        accuracy: Math.min(100, prev.accuracy + (Math.random() - 0.3) * 0.1),
        heartRate: Math.max(60, Math.min(100, prev.heartRate + (Math.random() - 0.5) * 4)),
        oxygenLevel: Math.max(95, Math.min(100, prev.oxygenLevel + (Math.random() - 0.5) * 2)),
        bloodPressure: {
          systolic: Math.max(110, Math.min(140, prev.bloodPressure.systolic + (Math.random() - 0.5) * 6)),
          diastolic: Math.max(70, Math.min(90, prev.bloodPressure.diastolic + (Math.random() - 0.5) * 4))
        },
        aiPredictions: prev.aiPredictions + Math.floor(Math.random() * 2),
        systemHealth: Math.max(95, Math.min(100, prev.systemHealth + (Math.random() - 0.5) * 2))
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // ECG Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let x = 0;

    const drawECG = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#10D9A4';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#10D9A4';
      ctx.beginPath();

      for (let i = 0; i < canvas.width; i++) {
        const y = canvas.height / 2 + 
          Math.sin((i + x) * 0.05) * 20 * Math.exp(-Math.abs(i - canvas.width / 2) * 0.01) +
          (i > canvas.width * 0.4 && i < canvas.width * 0.6 ? Math.random() * 15 - 7.5 : 0);
        
        if (i === 0) {
          ctx.moveTo(i, y);
        } else {
          ctx.lineTo(i, y);
        }
      }

      ctx.stroke();
      x += 3;
      animationId = requestAnimationFrame(drawECG);
    };

    drawECG();

    return () => cancelAnimationFrame(animationId);
  }, []);

  // Chart Animation
  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawChart = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw grid
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      
      for (let i = 0; i <= 5; i++) {
        const y = (canvas.height / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw data line
      ctx.strokeStyle = '#7C5CFC';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#7C5CFC';
      ctx.beginPath();

      const dataPoints = [30, 45, 35, 60, 40, 75, 55, 85, 70, 90];
      const stepX = canvas.width / (dataPoints.length - 1);

      dataPoints.forEach((point, index) => {
        const x = index * stepX;
        const y = canvas.height - (point / 100) * canvas.height;
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      // Draw points
      dataPoints.forEach((point, index) => {
        const x = index * stepX;
        const y = canvas.height - (point / 100) * canvas.height;
        
        ctx.fillStyle = '#7C5CFC';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    drawChart();
    const interval = setInterval(drawChart, 2000);

    return () => clearInterval(interval);
  }, []);

  const getMetricColor = (value: number, type: string) => {
    if (type === 'health') {
      return value > 90 ? '#10D9A4' : value > 70 ? '#F59E0B' : '#EF4444';
    }
    return '#7C5CFC';
  };

  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '20px',
      padding: '24px',
      backdropFilter: 'blur(10px)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Brain style={{ color: '#7C5CFC' }} />
            AI Health Dashboard
          </h3>
          <p style={{ color: '#94A3B8', fontSize: '14px' }}>Real-time patient monitoring analytics</p>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 12px',
          background: 'rgba(16,217,164,0.1)',
          border: '1px solid rgba(16,217,164,0.2)',
          borderRadius: '20px',
          color: '#10D9A4',
          fontSize: '12px',
          fontWeight: '600'
        }}>
          <div style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: '#10D9A4',
            animation: 'pulse 2s infinite'
          }} />
          LIVE
        </div>
      </div>

      {/* Main Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {/* Patients Monitored */}
        <div
          onMouseEnter={() => setActiveWidget('patients')}
          onMouseLeave={() => setActiveWidget(null)}
          style={{
            background: activeWidget === 'patients' ? 'rgba(124,92,252,0.1)' : 'rgba(255,255,255,0.02)',
            border: activeWidget === 'patients' ? '1px solid rgba(124,92,252,0.3)' : '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '16px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            transform: activeWidget === 'patients' ? 'translateY(-2px)' : 'translateY(0)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Users size={16} style={{ color: '#7C5CFC' }} />
            <span style={{ color: '#64748B', fontSize: '12px' }}>Patients</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#F1F5F9' }}>
            {metrics.patientsMonitored.toLocaleString()}
          </div>
          <div style={{ fontSize: '11px', color: '#10D9A4', marginTop: '4px' }}>
            +12 today
          </div>
        </div>

        {/* Alerts Prevented */}
        <div
          onMouseEnter={() => setActiveWidget('alerts')}
          onMouseLeave={() => setActiveWidget(null)}
          style={{
            background: activeWidget === 'alerts' ? 'rgba(16,217,164,0.1)' : 'rgba(255,255,255,0.02)',
            border: activeWidget === 'alerts' ? '1px solid rgba(16,217,164,0.3)' : '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '16px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            transform: activeWidget === 'alerts' ? 'translateY(-2px)' : 'translateY(0)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Shield size={16} style={{ color: '#10D9A4' }} />
            <span style={{ color: '#64748B', fontSize: '12px' }}>Alerts</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#F1F5F9' }}>
            {metrics.alertsPrevented}
          </div>
          <div style={{ fontSize: '11px', color: '#10D9A4', marginTop: '4px' }}>
            Prevented
          </div>
        </div>

        {/* Response Time */}
        <div
          onMouseEnter={() => setActiveWidget('response')}
          onMouseLeave={() => setActiveWidget(null)}
          style={{
            background: activeWidget === 'response' ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.02)',
            border: activeWidget === 'response' ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '16px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            transform: activeWidget === 'response' ? 'translateY(-2px)' : 'translateY(0)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Clock size={16} style={{ color: '#F59E0B' }} />
            <span style={{ color: '#64748B', fontSize: '12px' }}>Response</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#F1F5F9' }}>
            {formatTime(metrics.responseTime)}
          </div>
          <div style={{ fontSize: '11px', color: '#F59E0B', marginTop: '4px' }}>
            Avg time
          </div>
        </div>

        {/* Accuracy */}
        <div
          onMouseEnter={() => setActiveWidget('accuracy')}
          onMouseLeave={() => setActiveWidget(null)}
          style={{
            background: activeWidget === 'accuracy' ? 'rgba(16,217,164,0.1)' : 'rgba(255,255,255,0.02)',
            border: activeWidget === 'accuracy' ? '1px solid rgba(16,217,164,0.3)' : '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '16px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            transform: activeWidget === 'accuracy' ? 'translateY(-2px)' : 'translateY(0)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <CheckCircle size={16} style={{ color: '#10D9A4' }} />
            <span style={{ color: '#64748B', fontSize: '12px' }}>Accuracy</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#10D9A4' }}>
            {formatPercentage(metrics.accuracy)}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
            AI precision
          </div>
        </div>
      </div>

      {/* Live Vitals Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        {/* ECG Monitor */}
        <div style={{
          background: 'rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '12px',
          padding: '16px',
          position: 'relative'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Heart size={16} style={{ color: '#EF4444' }} />
                <span style={{ color: '#94A3B8', fontSize: '14px' }}>Heart Rate</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: '600', color: '#EF4444' }}>
                {formatHeartRate(metrics.heartRate)}
              </span>
            </div>
          <canvas
            ref={canvasRef}
            width={200}
            height={60}
            style={{
              background: 'rgba(0,0,0,0.2)',
              borderRadius: '8px',
              width: '100%'
            }}
          />
        </div>

        {/* Performance Chart */}
        <div style={{
          background: 'rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '12px',
          padding: '16px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={16} style={{ color: '#7C5CFC' }} />
              <span style={{ color: '#94A3B8', fontSize: '14px' }}>Performance</span>
            </div>
            <span style={{ fontSize: '12px', color: '#64748B' }}>Last 24h</span>
          </div>
          <canvas
            ref={chartCanvasRef}
            width={200}
            height={60}
            style={{
              background: 'rgba(0,0,0,0.2)',
              borderRadius: '8px',
              width: '100%'
            }}
          />
        </div>
      </div>

      {/* System Health Bar */}
      <div style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '12px',
        padding: '16px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={16} style={{ color: '#7C5CFC' }} />
            <span style={{ color: '#94A3B8', fontSize: '14px' }}>System Health</span>
          </div>
          <span style={{ fontSize: '16px', fontWeight: '600', color: getMetricColor(metrics.systemHealth, 'health') }}>
            {formatPercentage(metrics.systemHealth)}
          </span>
        </div>
        <div style={{
          width: '100%',
          height: '8px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${metrics.systemHealth}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${getMetricColor(metrics.systemHealth, 'health')}, ${getMetricColor(metrics.systemHealth, 'health')}CC)`,
            borderRadius: '4px',
            transition: 'width 2s ease'
          }} />
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default InteractiveHealthDashboard;
