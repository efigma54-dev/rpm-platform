import React, { useEffect, useRef } from 'react';
import { Heart, Activity, Shield, Brain, Wind, Eye, Stethoscope, Microscope, Pill, Syringe, Cross, Zap } from 'lucide-react';

interface FloatingElement {
  id: number;
  icon: React.ElementType;
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  rotation: number;
  color: string;
}

const MedicalBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const medicalIcons = [
    Heart, Activity, Shield, Brain, Wind, Eye, Stethoscope,
    Microscope, Pill, Syringe, Cross, Zap
  ];

  const colors = [
    '#7C5CFC', '#10D9A4', '#EF4444', '#F59E0B',
    '#3B82F6', '#A855F7', '#06B6D4'
  ];

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden'
      }}
    >
      {/* Gradient overlays */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 20% 20%, rgba(124,92,252,0.1) 0%, transparent 50%)',
        pointerEvents: 'none'
      }} />

      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 80% 80%, rgba(16,217,164,0.08) 0%, transparent 50%)',
        pointerEvents: 'none'
      }} />

      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 50% 50%, rgba(239,68,68,0.05) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      {/* Subtle grid */}
      <div style={{
        position: 'absolute',
        inset: 0,
        opacity: 0.02,
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)',
        backgroundSize: '50px 50px',
        pointerEvents: 'none'
      }} />
    </div>
  );
};

export default MedicalBackground;
