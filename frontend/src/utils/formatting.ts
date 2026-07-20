/**
 * Formatting utilities for medical vitals, percentages, and metrics
 */

export const formatHeartRate = (val: number | string): string => {
  const num = typeof val === 'string' ? parseFloat(val) : val;
  return isNaN(num) ? '-- bpm' : `${Math.round(num)} bpm`;
};

export const formatOxygenLevel = (val: number | string): string => {
  const num = typeof val === 'string' ? parseFloat(val) : val;
  return isNaN(num) ? '--%' : `${Math.round(num)}%`;
};

export const formatBloodPressure = (systolic: number | string, diastolic: number | string): string => {
  const sys = typeof systolic === 'string' ? parseFloat(systolic) : systolic;
  const dia = typeof diastolic === 'string' ? parseFloat(diastolic) : diastolic;
  if (isNaN(sys) || isNaN(dia)) return '--/--';
  return `${Math.round(sys)}/${Math.round(dia)}`;
};

export const formatTemperature = (val: number | string): string => {
  const num = typeof val === 'string' ? parseFloat(val) : val;
  return isNaN(num) ? '--°F' : `${num.toFixed(1)}°F`;
};

export const formatPercentage = (val: number | string): string => {
  const num = typeof val === 'string' ? parseFloat(val) : val;
  return isNaN(num) ? '--%' : `${Math.round(num)}%`;
};

export const formatLatency = (val: number | string): string => {
  const num = typeof val === 'string' ? parseFloat(val) : val;
  return isNaN(num) ? '--ms' : `${Math.round(num)}ms`;
};

export const formatTime = (val: number | string): string => {
  const num = typeof val === 'string' ? parseFloat(val) : val;
  return isNaN(num) ? '--s' : `${num.toFixed(1)}s`;
};
