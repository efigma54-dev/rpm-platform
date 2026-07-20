"""
MediPulse AI Service
Integrates with Groq API for patient status analysis and summaries
"""

import os
import json
from typing import Dict, List, Optional
from datetime import datetime, timedelta
from dotenv import load_dotenv
import httpx

load_dotenv()

class GroqAIService:
    """AI service using Groq API for patient analysis"""
    
    def __init__(self):
        self.api_key = os.getenv('GROQ_API_KEY')
        self.base_url = "https://api.groq.com/openai/v1"
        self.model = "llama3-70b-8192"  # Free tier model
        
        if not self.api_key:
            print("Warning: GROQ_API_KEY not found. AI features will be disabled.")
    
    async def generate_patient_summary(self, patient_data: Dict, recent_vitals: List[Dict], 
                                   active_alerts: List[Dict]) -> Optional[str]:
        """Generate AI-powered patient status summary"""
        if not self.api_key:
            return self._generate_fallback_summary(patient_data, recent_vitals, active_alerts)
        
        try:
            # Prepare context for AI
            vitals_summary = self._summarize_vitals(recent_vitals)
            alerts_summary = self._summarize_alerts(active_alerts)
            
            prompt = f"""
            As a medical AI assistant, provide a concise clinical summary for this patient:

            PATIENT INFO:
            - Name: {patient_data.get('full_name', 'Unknown')}
            - Age: {self._calculate_age(patient_data.get('date_of_birth'))} years
            - Gender: {patient_data.get('gender', 'Unknown')}
            - Diagnosis: {patient_data.get('diagnosis', 'Not specified')}
            - Status: {patient_data.get('status', 'Unknown')}

            RECENT VITALS (Last 24 hours):
            {vitals_summary}

            ACTIVE ALERTS:
            {alerts_summary}

            Please provide:
            1. Overall patient status (Stable/Monitoring/Attention Required)
            2. Key concerns or trends
            3. Recommended actions
            4. Risk level (Low/Medium/High)

            Keep the response concise (under 150 words) and clinically focused.
            """

            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
            
            data = {
                "model": self.model,
                "messages": [
                    {"role": "system", "content": "You are a helpful medical AI assistant providing clinical summaries."},
                    {"role": "user", "content": prompt}
                ],
                "max_tokens": 300,
                "temperature": 0.3
            }
            
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=headers,
                    json=data
                )
                response.raise_for_status()
                
                result = response.json()
                return result["choices"][0]["message"]["content"].strip()
        
        except Exception as e:
            print(f"Error generating AI summary: {e}")
            return self._generate_fallback_summary(patient_data, recent_vitals, active_alerts)
    
    def _summarize_vitals(self, vitals: List[Dict]) -> str:
        """Summarize recent vital signs"""
        if not vitals:
            return "No recent vital data available"
        
        latest = vitals[0]
        return f"""
        - Heart Rate: {latest.get('heart_rate', 'N/A')} bpm
        - SpO2: {latest.get('spo2', 'N/A')}%
        - Blood Pressure: {latest.get('systolic_bp', 'N/A')}/{latest.get('diastolic_bp', 'N/A')} mmHg
        - Temperature: {latest.get('temperature', 'N/A')}°C
        - Respiratory Rate: {latest.get('respiratory_rate', 'N/A')} breaths/min
        """
    
    def _summarize_alerts(self, alerts: List[Dict]) -> str:
        """Summarize active alerts"""
        if not alerts:
            return "No active alerts"
        
        alert_summary = []
        for alert in alerts[:5]:  # Limit to top 5 alerts
            alert_summary.append(
                f"- {alert.get('severity', 'Unknown').upper()}: {alert.get('title', 'Unknown alert')}"
            )
        
        return "\n".join(alert_summary)
    
    def _calculate_age(self, date_of_birth: str) -> int:
        """Calculate patient age from date of birth"""
        try:
            if not date_of_birth:
                return 0
            birth_date = datetime.fromisoformat(date_of_birth.replace('Z', '+00:00'))
            today = datetime.now()
            return today.year - birth_date.year - ((today.month, today.day) < (birth_date.month, birth_date.day))
        except:
            return 0
    
    def _generate_fallback_summary(self, patient_data: Dict, recent_vitals: List[Dict], 
                                active_alerts: List[Dict]) -> str:
        """Generate fallback summary when AI is unavailable"""
        status = patient_data.get('status', 'stable').title()
        active_count = len([a for a in active_alerts if a.get('status') == 'active'])
        
        if active_count == 0:
            return f"Patient appears {status.lower()} with no active alerts. Continue routine monitoring."
        elif active_count <= 2:
            return f"Patient requires attention with {active_count} active alerts. Review vital trends and consider intervention."
        else:
            return f"Patient requires immediate attention with {active_count} active alerts. Critical assessment recommended."
    
    async def analyze_vital_trends(self, patient_id: str, vitals_history: List[Dict]) -> Optional[Dict]:
        """Analyze vital trends and provide insights"""
        if not self.api_key or len(vitals_history) < 10:
            return None
        
        try:
            # Calculate basic trend statistics
            trends = {}
            for vital in ['heart_rate', 'spo2', 'systolic_bp', 'diastolic_bp', 'temperature']:
                values = [v.get(vital) for v in vitals_history if v.get(vital) is not None]
                if len(values) >= 5:
                    recent_avg = sum(values[:5]) / 5
                    older_avg = sum(values[5:10]) / 5 if len(values) >= 10 else recent_avg
                    trend = "improving" if recent_avg < older_avg else "worsening" if recent_avg > older_avg else "stable"
                    trends[vital] = {
                        "trend": trend,
                        "recent_avg": round(recent_avg, 1),
                        "change_percent": round(((recent_avg - older_avg) / older_avg) * 100, 1) if older_avg != 0 else 0
                    }
            
            return trends
            
        except Exception as e:
            print(f"Error analyzing trends: {e}")
            return None

# Global AI service instance
ai_service = GroqAIService()
