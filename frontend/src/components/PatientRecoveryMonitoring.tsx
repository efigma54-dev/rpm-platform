/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect, useRef } from 'react';
import { Heart, Activity, Brain, Shield, TrendingUp, Clock, AlertCircle, CheckCircle, User, Zap } from 'lucide-react';
import { formatHeartRate, formatOxygenLevel, formatBloodPressure, formatTemperature, formatPercentage, formatTime } from '@/utils/formatting';

interface VitalData {
  heartRate: number;
  oxygenLevel: number;
  bloodPressure: { systolic: number; diastolic: number };
  temperature: number;
  timestamp: Date;
}

interface RecoveryMetrics {
  recoveryRate: number;
  stabilityScore: number;
  aiPrediction: string;
  responseTime: number;
  monitoringAccuracy: number;
}

const PatientRecoveryMonitoring: React.FC = () => {
  const [vitals, setVitals] = useState<VitalData>({
    heartRate: 72,
    oxygenLevel: 98,
    bloodPressure: { systolic: 120, diastolic: 80 },
    temperature: 98.6,
    timestamp: new Date()
  });

  const [recoveryMetrics, setRecoveryMetrics] = useState<RecoveryMetrics>({
    recoveryRate: 87,
    stabilityScore: 92,
    aiPrediction: 'Positive Recovery Trajectory',
    responseTime: 2.3,
    monitoringAccuracy: 99.7
  });

  const [isAnimating, setIsAnimating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simulate real-time vitals
  useEffect(() => {
    const interval = setInterval(() => {
      setVitals(prev => ({
        heartRate: Math.max(60, Math.min(100, prev.heartRate + (Math.random() - 0.5) * 4)),
        oxygenLevel: Math.max(95, Math.min(100, prev.oxygenLevel + (Math.random() - 0.5) * 2)),
        bloodPressure: {
          systolic: Math.max(110, Math.min(140, prev.bloodPressure.systolic + (Math.random() - 0.5) * 6)),
          diastolic: Math.max(70, Math.min(90, prev.bloodPressure.diastolic + (Math.random() - 0.5) * 4))
        },
        temperature: Math.max(97.5, Math.min(99.5, prev.temperature + (Math.random() - 0.5) * 0.2)),
        timestamp: new Date()
      }));

      // Update recovery metrics
      setRecoveryMetrics(prev => ({
        recoveryRate: Math.min(100, prev.recoveryRate + (Math.random() - 0.3) * 2),
        stabilityScore: Math.min(100, Math.max(80, prev.stabilityScore + (Math.random() - 0.5) * 3)),
        aiPrediction: Math.random() > 0.7 ? 'Optimal Recovery' : 'Positive Recovery Trajectory',
        responseTime: Math.max(1.5, Math.min(5, prev.responseTime + (Math.random() - 0.5) * 0.5)),
        monitoringAccuracy: Math.min(100, prev.monitoringAccuracy + (Math.random() - 0.5) * 0.3)
      }));
    }, 2000);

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
      ctx.beginPath();

      for (let i = 0; i < canvas.width; i++) {
        const y = canvas.height / 2 + 
          Math.sin((i + x) * 0.05) * 20 * Math.exp(-Math.abs(i - canvas.width / 2) * 0.01) +
          (i > canvas.width * 0.4 && i < canvas.width * 0.6 ? Math.random() * 10 - 5 : 0);
        
        if (i === 0) {
          ctx.moveTo(i, y);
        } else {
          ctx.lineTo(i, y);
        }
      }

      ctx.stroke();
      x += 2;
      animationId = requestAnimationFrame(drawECG);
    };

    drawECG();

    return () => cancelAnimationFrame(animationId);
  }, []);

  const getVitalStatus = (vital: string, value: number) => {
    const thresholds: Record<string, { min: number; max: number }> = {
      heartRate: { min: 60, max: 100 },
      oxygenLevel: { min: 95, max: 100 },
      temperature: { min: 97.5, max: 99.5 }
    };

    const threshold = thresholds[vital];
    if (!threshold) return 'normal';

    if (value < threshold.min || value > threshold.max) {
      return 'critical';
    }
    return 'normal';
  };

  const getVitalColor = (status: string) => {
    switch (status) {
      case 'critical': return '#EF4444';
      case 'warning': return '#F59E0B';
      default: return '#10D9A4';
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(16,217,164,0.05) 0%, rgba(124,92,252,0.05) 100%)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '24px',
      padding: '40px',
      margin: '40px 0',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Heart style={{ color: '#EF4444' }} />
            Patient Recovery Monitoring
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '16px' }}>
            Real-time AI-powered patient recovery analysis
          </p>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 16px',
          background: 'rgba(16,217,164,0.1)',
          border: '1px solid rgba(16,217,164,0.2)',
          borderRadius: '20px',
          color: '#10D9A4',
          fontSize: '14px',
          fontWeight: '600'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#10D9A4',
            animation: 'pulse 2s infinite'
          }} />
          Live Monitoring
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
        {/* Live Vitals Panel */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '16px',
          padding: '24px'
        }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity style={{ color: '#7C5CFC' }} />
            Live Vitals
          </h3>
          
          <div style={{ display: 'grid', gap: '16px' }}>
            {/* Heart Rate */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Heart size={20} style={{ color: getVitalColor(getVitalStatus('heartRate', vitals.heartRate)) }} />
                <span style={{ color: '#94A3B8', fontSize: '14px' }}>Heart Rate</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: '600', color: getVitalColor(getVitalStatus('heartRate', vitals.heartRate)) }}>
                {formatHeartRate(vitals.heartRate)}
              </span>
            </div>

            {/* Oxygen Level */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={20} style={{ color: getVitalColor(getVitalStatus('oxygenLevel', vitals.oxygenLevel)) }} />
                <span style={{ color: '#94A3B8', fontSize: '14px' }}>Oxygen Level</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: '600', color: getVitalColor(getVitalStatus('oxygenLevel', vitals.oxygenLevel)) }}>
                {formatOxygenLevel(vitals.oxygenLevel)}
              </span>
            </div>

            {/* Blood Pressure */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={20} style={{ color: '#7C5CFC' }} />
                <span style={{ color: '#94A3B8', fontSize: '14px' }}>Blood Pressure</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: '600', color: '#7C5CFC' }}>
                {formatBloodPressure(vitals.bloodPressure.systolic, vitals.bloodPressure.diastolic)}
              </span>
            </div>

            {/* Temperature */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={20} style={{ color: getVitalColor(getVitalStatus('temperature', vitals.temperature)) }} />
                <span style={{ color: '#94A3B8', fontSize: '14px' }}>Temperature</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: '600', color: getVitalColor(getVitalStatus('temperature', vitals.temperature)) }}>
                {formatTemperature(vitals.temperature)}
              </span>
            </div>
          </div>

          {/* ECG Display */}
          <div style={{ marginTop: '24px' }}>
            <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#94A3B8' }}>
              Heart Rhythm
            </h4>
            <canvas
              ref={canvasRef}
              width={280}
              height={80}
              style={{
                background: 'rgba(0,0,0,0.2)',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            />
          </div>
        </div>

        {/* Recovery Progress */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '16px',
          padding: '24px'
        }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp style={{ color: '#10D9A4' }} />
            Recovery Progress
          </h3>

          {/* Recovery Rate */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#94A3B8', fontSize: '14px' }}>Recovery Rate</span>
              <span style={{ fontSize: '16px', fontWeight: '600', color: '#10D9A4' }}>
                {formatPercentage(recoveryMetrics.recoveryRate)}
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
                width: `${recoveryMetrics.recoveryRate}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #10D9A4, #34D399)',
                borderRadius: '4px',
                transition: 'width 2s ease'
              }} />
            </div>
          </div>

          {/* Stability Score */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#94A3B8', fontSize: '14px' }}>Stability Score</span>
              <span style={{ fontSize: '16px', fontWeight: '600', color: '#7C5CFC' }}>
                {formatPercentage(recoveryMetrics.stabilityScore)}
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
                width: `${recoveryMetrics.stabilityScore}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #7C5CFC, #8B6BFF)',
                borderRadius: '4px',
                transition: 'width 2s ease'
              }} />
            </div>
          </div>

          {/* AI Prediction */}
          <div style={{
            background: 'rgba(124,92,252,0.1)',
            border: '1px solid rgba(124,92,252,0.2)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Brain size={20} style={{ color: '#7C5CFC' }} />
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#7C5CFC' }}>
                AI Prediction
              </span>
            </div>
            <p style={{ fontSize: '16px', color: '#F1F5F9', fontWeight: '500' }}>
              {recoveryMetrics.aiPrediction}
            </p>
          </div>

          {/* Response Time */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} style={{ color: '#F59E0B' }} />
              <span style={{ color: '#94A3B8', fontSize: '14px' }}>Response Time</span>
            </div>
            <span style={{ fontSize: '16px', fontWeight: '600', color: '#F59E0B' }}>
              {formatTime(recoveryMetrics.responseTime)}
            </span>
          </div>
        </div>

        {/* Monitoring Stats */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '16px',
          padding: '24px'
        }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield style={{ color: '#F59E0B' }} />
            Monitoring Stats
          </h3>

          <div style={{ display: 'grid', gap: '16px' }}>
            {/* Monitoring Accuracy */}
            <div style={{
              background: 'rgba(16,217,164,0.1)',
              border: '1px solid rgba(16,217,164,0.2)',
              borderRadius: '12px',
              padding: '16px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#94A3B8', fontSize: '14px' }}>Monitoring Accuracy</span>
                <span style={{ fontSize: '20px', fontWeight: '700', color: '#10D9A4' }}>
                  {formatPercentage(recoveryMetrics.monitoringAccuracy)}
                </span>
              </div>
            </div>

            {/* Alert Status */}
            <div style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: '12px',
              padding: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={20} style={{ color: '#10D9A4' }} />
                <span style={{ color: '#10D9A4', fontSize: '14px', fontWeight: '600' }}>
                  All Systems Normal
                </span>
              </div>
            </div>

            {/* Patient Status */}
            <div style={{
              background: 'rgba(124,92,252,0.1)',
              border: '1px solid rgba(124,92,252,0.2)',
              borderRadius: '12px',
              padding: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <User size={20} style={{ color: '#7C5CFC' }} />
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#7C5CFC' }}>
                  Patient Status
                </span>
              </div>
              <p style={{ fontSize: '16px', color: '#F1F5F9' }}>
                Stable & Improving
              </p>
            </div>

            {/* Last Update */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', fontSize: '12px' }}>
              <Clock size={14} />
              <span>Last updated: {vitals.timestamp.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ marginTop: '32px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock style={{ color: '#94A3B8' }} />
          Recovery Timeline
        </h3>
        
        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
          {[
            { time: 'Day 1', status: 'Critical', color: '#EF4444' },
            { time: 'Day 3', status: 'Stable', color: '#F59E0B' },
            { time: 'Day 5', status: 'Improving', color: '#7C5CFC' },
            { time: 'Day 7', status: 'Good', color: '#10D9A4' },
            { time: 'Current', status: 'Excellent', color: '#10D9A4' }
          ].map((milestone, index) => (
            <div
              key={index}
              style={{
                minWidth: '120px',
                background: 'rgba(255,255,255,0.03)',
                border: `1px solid ${milestone.color}40`,
                borderRadius: '12px',
                padding: '16px',
                textAlign: 'center'
              }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: `${milestone.color}20`,
                border: `2px solid ${milestone.color}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 8px'
              }}>
                {index < 4 ? <CheckCircle size={20} style={{ color: milestone.color }} /> : <Zap size={20} style={{ color: milestone.color }} />}
              </div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>
                {milestone.time}
              </div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: milestone.color }}>
                {milestone.status}
              </div>
            </div>
          ))}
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

export default PatientRecoveryMonitoring;
