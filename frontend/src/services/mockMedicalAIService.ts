import { MedicalReport, HealthMetric, MedicalInsight, DoctorSummary } from '@/types'

// Mock Data Generators for AI Analysis
function generateMockMetrics(): HealthMetric[] {
  return [
    {
      id: 'm1',
      name: 'Hemoglobin',
      value: '11.2',
      unit: 'g/dL',
      referenceRange: '13.5 - 17.5',
      status: 'Abnormal',
      trend: 'down',
      description: 'Your hemoglobin is slightly below the normal range, indicating mild anemia. This can cause fatigue.'
    },
    {
      id: 'm2',
      name: 'Blood Sugar (Fasting)',
      value: '95',
      unit: 'mg/dL',
      referenceRange: '70 - 100',
      status: 'Normal',
      trend: 'stable',
      description: 'Your blood sugar is within the healthy range.'
    },
    {
      id: 'm3',
      name: 'Cholesterol (LDL)',
      value: '145',
      unit: 'mg/dL',
      referenceRange: '< 100',
      status: 'Abnormal',
      trend: 'up',
      description: 'Your LDL (bad cholesterol) is elevated. High LDL can increase the risk of heart disease.'
    },
    {
      id: 'm4',
      name: 'Vitamin D',
      value: '32',
      unit: 'ng/mL',
      referenceRange: '30 - 100',
      status: 'Normal',
      trend: 'up',
      description: 'Your Vitamin D levels are sufficient, though on the lower end of normal.'
    }
  ]
}

function generateMockInsights(): MedicalInsight[] {
  return [
    {
      category: 'Cardiovascular Risk',
      findings: [
        'Elevated LDL Cholesterol levels observed.',
        'Blood pressure (if recorded) remains stable.'
      ],
      severity: 'Moderate'
    },
    {
      category: 'Hematology',
      findings: [
        'Mild anemia detected based on low hemoglobin.',
        'No other significant blood abnormalities.'
      ],
      severity: 'Low'
    }
  ]
}

function generateDoctorSummary(): DoctorSummary {
  return {
    overview: 'Patient presents with mild anemia and elevated LDL cholesterol. Overall metabolic panel is stable.',
    keyMetrics: generateMockMetrics().filter(m => m.status === 'Abnormal'),
    criticalFindings: [
      'Hemoglobin dropped by 1.5 g/dL since last year.',
      'LDL Cholesterol increased by 20 mg/dL.'
    ],
    recommendedQuestions: [
      'Should I start taking an iron supplement for the anemia?',
      'Are there dietary changes I should make to lower my LDL?',
      'Do we need to schedule a follow-up lipid panel?'
    ]
  }
}

export const MockMedicalAIService = {
  /**
   * Simulates sending a document to an OCR + LLM pipeline
   */
  async analyzeReport(reportId: string): Promise<Partial<MedicalReport>> {
    return new Promise((resolve) => {
      // Simulate heavy AI processing delay
      setTimeout(() => {
        resolve({
          status: 'Completed',
          overallScore: 78,
          riskLevel: 'Moderate',
          metrics: generateMockMetrics(),
          insights: generateMockInsights(),
          doctorSummary: generateDoctorSummary(),
          rawText: 'MOCK OCR TEXT:\nComplete Blood Count (CBC)\nHemoglobin: 11.2 g/dL\nFasting Glucose: 95 mg/dL\nLipid Panel\nLDL: 145 mg/dL'
        })
      }, 3500)
    })
  },

  /**
   * Simulates querying an LLM about a specific report
   */
  async askQuestion(reportId: string, question: string): Promise<string> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const q = question.toLowerCase()
        let answer = "I'm sorry, I couldn't understand that question related to your report. Please ask about your metrics, risks, or what to discuss with your doctor."
        
        if (q.includes('hemoglobin') || q.includes('anemia')) {
          answer = "Your hemoglobin is 11.2 g/dL, which is below the normal range (13.5 - 17.5). This indicates mild anemia, which might explain if you've been feeling tired lately. I recommend discussing iron supplements with your doctor."
        } else if (q.includes('cholesterol') || q.includes('ldl') || q.includes('heart')) {
          answer = "Your LDL cholesterol is 145 mg/dL, which is considered elevated. It's best to keep this under 100 mg/dL. Your doctor might suggest dietary changes or medication."
        } else if (q.includes('sugar') || q.includes('glucose') || q.includes('diabetes')) {
          answer = "Your fasting blood sugar is 95 mg/dL, which is perfectly normal. It falls within the healthy range of 70-100 mg/dL."
        } else if (q.includes('doctor') || q.includes('ask') || q.includes('summary')) {
          answer = "Based on your report, you should ask your doctor: 1) Should I take iron supplements for my hemoglobin? 2) How can I safely lower my LDL cholesterol?"
        }

        resolve(answer + "\n\n**Disclaimer:** I am an AI, not a doctor. This information is for educational purposes and should not replace professional medical advice.")
      }, 1500)
    })
  }
}
