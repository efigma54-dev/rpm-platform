// User acceptance testing and feedback collection utilities
export interface UATConfig {
  enabled: boolean;
  environment: 'staging' | 'production';
  testScenarios: TestScenario[];
  participants: Participant[];
  feedback: FeedbackConfig;
  reporting: ReportingConfig;
  notifications: NotificationConfig;
}

export interface TestScenario {
  id: string;
  name: string;
  description: string;
  category: 'functional' | 'usability' | 'performance' | 'accessibility' | 'security';
  priority: 'high' | 'medium' | 'low';
  steps: TestStep[];
  acceptanceCriteria: AcceptanceCriteria[];
  estimatedTime: number; // minutes
}

export interface TestStep {
  id: string;
  description: string;
  action: string;
  expectedResult: string;
  testData?: any;
  screenshots: boolean;
  notes: boolean;
}

export interface AcceptanceCriteria {
  id: string;
  description: string;
  type: 'must' | 'should' | 'could';
  measurable: boolean;
  threshold?: number;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'doctor' | 'nurse' | 'admin' | 'tester';
  experience: 'novice' | 'intermediate' | 'expert';
  demographics: {
    age: number;
    gender: string;
    location: string;
  };
  assignedScenarios: string[];
}

export interface FeedbackConfig {
  enabled: boolean;
  methods: ('survey' | 'interview' | 'observation' | 'analytics')[];
  questions: FeedbackQuestion[];
  scales: FeedbackScale[];
}

export interface FeedbackQuestion {
  id: string;
  type: 'rating' | 'text' | 'multiple' | 'boolean';
  category: 'usability' | 'functionality' | 'performance' | 'satisfaction' | 'recommendation';
  question: string;
  required: boolean;
  options?: string[];
  scale?: number;
}

export interface FeedbackScale {
  name: string;
  type: 'likert' | 'satisfaction' | 'ease';
  min: number;
  max: number;
  labels: string[];
}

export interface ReportingConfig {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'on-demand';
  formats: ('html' | 'pdf' | 'excel' | 'json')[];
  recipients: string[];
  templates: ReportTemplate[];
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  sections: ReportSection[];
}

export interface ReportSection {
  id: string;
  title: string;
  type: 'summary' | 'metrics' | 'feedback' | 'issues' | 'recommendations';
  content: any;
}

export interface NotificationConfig {
  enabled: boolean;
  channels: ('email' | 'slack' | 'webhook')[];
  triggers: NotificationTrigger[];
}

export interface NotificationTrigger {
  event: 'test_completed' | 'test_failed' | 'feedback_received' | 'report_generated';
  recipients: string[];
  message: string;
}

export interface UATSession {
  id: string;
  participantId: string;
  scenarioId: string;
  startTime: string;
  endTime?: string;
  status: 'in_progress' | 'completed' | 'abandoned' | 'failed';
  results: TestResult[];
  feedback: UserFeedback[];
  screenshots: Screenshot[];
  notes: string;
}

export interface TestResult {
  stepId: string;
  status: 'pass' | 'fail' | 'skip';
  actualResult: string;
  expectedMatched: boolean;
  timeSpent: number; // seconds
  confidence: number; // 1-10
  issues: string[];
  screenshot?: string;
}

export interface UserFeedback {
  questionId: string;
  response: any;
  timestamp: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
}

export interface Screenshot {
  id: string;
  stepId: string;
  timestamp: string;
  url: string;
  description: string;
}

export interface UATReport {
  id: string;
  generatedAt: string;
  period: {
    start: string;
    end: string;
  };
  summary: UATSummary;
  scenarios: ScenarioReport[];
  participants: ParticipantReport[];
  feedback: FeedbackAnalysis;
  issues: IssueReport[];
  recommendations: RecommendationReport[];
}

export interface UATSummary {
  totalScenarios: number;
  completedScenarios: number;
  totalParticipants: number;
  successRate: number;
  averageTime: number;
  overallSatisfaction: number;
  keyFindings: string[];
}

export interface ScenarioReport {
  scenarioId: string;
  scenarioName: string;
  participants: number;
  successRate: number;
  averageTime: number;
  issues: string[];
  feedback: any;
}

export interface ParticipantReport {
  participantId: string;
  participantName: string;
  scenariosCompleted: number;
  successRate: number;
  averageTime: number;
  feedback: any;
  issues: string[];
}

export interface FeedbackAnalysis {
  overallSatisfaction: number;
  categoryScores: Record<string, number>;
  themes: string[];
  concerns: string[];
  suggestions: string[];
}

export interface IssueReport {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  description: string;
  frequency: number;
  affectedScenarios: string[];
  reproductionSteps: string[];
  suggestedFix: string;
}

export interface RecommendationReport {
  id: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  category: string;
  title: string;
  description: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
  owner: string;
  deadline: string;
}

export class UserAcceptanceTesting {
  private static instance: UserAcceptanceTesting;
  private config: UATConfig;
  private sessions: Map<string, UATSession> = new Map();
  private currentSession: UATSession | null = null;

  static getInstance(): UserAcceptanceTesting {
    if (!UserAcceptanceTesting.instance) {
      UserAcceptanceTesting.instance = new UserAcceptanceTesting();
    }
    return UserAcceptanceTesting.instance;
  }

  constructor() {
    this.config = this.getDefaultConfig();
  }

  // Get default configuration
  private getDefaultConfig(): UATConfig {
    return {
      enabled: true,
      environment: 'staging',
      testScenarios: [
        {
          id: 'patient_registration',
          name: 'Patient Registration Flow',
          description: 'Test the complete patient registration process',
          category: 'functional',
          priority: 'high',
          steps: [
            {
              id: 'visit_homepage',
              description: 'Navigate to homepage',
              action: 'Open the application homepage',
              expectedResult: 'Homepage loads successfully with all elements visible',
              screenshots: true,
              notes: false
            },
            {
              id: 'click_signup',
              description: 'Click on Sign Up button',
              action: 'Click the "For Patients" button then "Sign Up"',
              expectedResult: 'Sign up page loads with registration form',
              screenshots: true,
              notes: false
            },
            {
              id: 'fill_form',
              description: 'Fill registration form',
              action: 'Complete all required fields in the registration form',
              expectedResult: 'All fields are filled correctly',
              screenshots: true,
              notes: true
            },
            {
              id: 'submit_form',
              description: 'Submit registration',
              action: 'Click the submit button',
              expectedResult: 'Registration is successful and user is redirected',
              screenshots: true,
              notes: false
            }
          ],
          acceptanceCriteria: [
            {
              id: 'registration_success',
              description: 'User can successfully register as a patient',
              type: 'must',
              measurable: true
            },
            {
              id: 'form_validation',
              description: 'Form validates input correctly',
              type: 'must',
              measurable: true
            },
            {
              id: 'email_verification',
              description: 'Email verification process works',
              type: 'should',
              measurable: true
            }
          ],
          estimatedTime: 15
        },
        {
          id: 'patient_dashboard',
          name: 'Patient Dashboard Navigation',
          description: 'Test patient dashboard functionality and navigation',
          category: 'usability',
          priority: 'high',
          steps: [
            {
              id: 'login',
              description: 'Login to patient account',
              action: 'Enter credentials and click login',
              expectedResult: 'Successfully logged in and redirected to dashboard',
              screenshots: true,
              notes: false
            },
            {
              id: 'view_vitals',
              description: 'View vital signs',
              action: 'Navigate to vitals section',
              expectedResult: 'Vital signs are displayed correctly',
              screenshots: true,
              notes: false
            },
            {
              id: 'view_appointments',
              description: 'View appointments',
              action: 'Navigate to appointments section',
              expectedResult: 'Appointments list is displayed',
              screenshots: true,
              notes: false
            },
            {
              id: 'book_appointment',
              description: 'Book new appointment',
              action: 'Click book appointment and fill form',
              expectedResult: 'Appointment booking form opens and works',
              screenshots: true,
              notes: true
            }
          ],
          acceptanceCriteria: [
            {
              id: 'dashboard_access',
              description: 'Patient can access and navigate dashboard',
              type: 'must',
              measurable: true
            },
            {
              id: 'data_visibility',
              description: 'Patient data is clearly visible and understandable',
              type: 'should',
              measurable: true
            },
            {
              id: 'navigation_ease',
              description: 'Navigation is intuitive and easy to use',
              type: 'should',
              measurable: true,
              threshold: 8
            }
          ],
          estimatedTime: 20
        },
        {
          id: 'doctor_workflow',
          name: 'Doctor Workflow Testing',
          description: 'Test doctor-specific functionality and workflow',
          category: 'functional',
          priority: 'high',
          steps: [
            {
              id: 'doctor_login',
              description: 'Login as doctor',
              action: 'Login with doctor credentials',
              expectedResult: 'Successfully logged in to doctor dashboard',
              screenshots: true,
              notes: false
            },
            {
              id: 'view_patients',
              description: 'View patient list',
              action: 'Navigate to patients section',
              expectedResult: 'Patient list is displayed with relevant information',
              screenshots: true,
              notes: false
            },
            {
              id: 'review_vitals',
              description: 'Review patient vitals',
              action: 'Select a patient and view their vitals',
              expectedResult: 'Vital signs are displayed with charts and data',
              screenshots: true,
              notes: false
            },
            {
              id: 'create_prescription',
              description: 'Create prescription',
              action: 'Navigate to prescription creation and fill form',
              expectedResult: 'Prescription form works and saves correctly',
              screenshots: true,
              notes: true
            }
          ],
          acceptanceCriteria: [
            {
              id: 'workflow_completion',
              description: 'Doctor can complete daily workflow tasks',
              type: 'must',
              measurable: true
            },
            {
              id: 'data_accuracy',
              description: 'Patient data is accurate and up-to-date',
              type: 'must',
              measurable: true
            },
            {
              id: 'efficiency',
              description: 'Workflow is efficient and saves time',
              type: 'could',
              measurable: true,
              threshold: 5
            }
          ],
          estimatedTime: 25
        },
        {
          id: 'performance_test',
          name: 'Performance and Load Testing',
          description: 'Test application performance under various conditions',
          category: 'performance',
          priority: 'medium',
          steps: [
            {
              id: 'page_load',
              description: 'Test page load times',
              action: 'Navigate through different pages and measure load times',
              expectedResult: 'Pages load within acceptable time limits',
              screenshots: false,
              notes: true
            },
            {
              id: 'response_time',
              description: 'Test API response times',
              action: 'Perform various actions and measure response times',
              expectedResult: 'API responses are fast and consistent',
              screenshots: false,
              notes: true
            },
            {
              id: 'concurrent_users',
              description: 'Test with multiple users',
              action: 'Simulate multiple users performing actions',
              expectedResult: 'System handles concurrent users without degradation',
              screenshots: false,
              notes: true
            }
          ],
          acceptanceCriteria: [
            {
              id: 'load_time',
              description: 'Page load times are under 3 seconds',
              type: 'must',
              measurable: true,
              threshold: 3000
            },
            {
              id: 'response_time',
              description: 'API response times are under 1 second',
              type: 'must',
              measurable: true,
              threshold: 1000
            },
            {
              id: 'concurrent_handling',
              description: 'System handles 50 concurrent users',
              type: 'should',
              measurable: true
            }
          ],
          estimatedTime: 30
        }
      ],
      participants: [
        {
          id: 'participant_1',
          name: 'John Doe',
          email: 'john.doe@example.com',
          role: 'patient',
          experience: 'intermediate',
          demographics: {
            age: 35,
            gender: 'male',
            location: 'New York, NY'
          },
          assignedScenarios: ['patient_registration', 'patient_dashboard']
        },
        {
          id: 'participant_2',
          name: 'Dr. Jane Smith',
          email: 'jane.smith@example.com',
          role: 'doctor',
          experience: 'expert',
          demographics: {
            age: 42,
            gender: 'female',
            location: 'Boston, MA'
          },
          assignedScenarios: ['doctor_workflow']
        },
        {
          id: 'participant_3',
          name: 'Test User',
          email: 'test@example.com',
          role: 'tester',
          experience: 'expert',
          demographics: {
            age: 30,
            gender: 'other',
            location: 'San Francisco, CA'
          },
          assignedScenarios: ['performance_test']
        }
      ],
      feedback: {
        enabled: true,
        methods: ['survey', 'interview', 'observation'],
        questions: [
          {
            id: 'overall_satisfaction',
            type: 'rating',
            category: 'satisfaction',
            question: 'Overall, how satisfied are you with the application?',
            required: true,
            scale: 10
          },
          {
            id: 'ease_of_use',
            type: 'rating',
            category: 'usability',
            question: 'How easy was the application to use?',
            required: true,
            scale: 10
          },
          {
            id: 'functionality_rating',
            type: 'rating',
            category: 'functionality',
            question: 'Rate the functionality of the application',
            required: true,
            scale: 10
          },
          {
            id: 'performance_rating',
            type: 'rating',
            category: 'performance',
            question: 'How would you rate the performance of the application?',
            required: true,
            scale: 10
          },
          {
            id: 'recommendation',
            type: 'boolean',
            category: 'recommendation',
            question: 'Would you recommend this application to others?',
            required: true
          },
          {
            id: 'improvements',
            type: 'text',
            category: 'satisfaction',
            question: 'What improvements would you suggest?',
            required: false
          },
          {
            id: 'best_features',
            type: 'text',
            category: 'satisfaction',
            question: 'What did you like most about the application?',
            required: false
          },
          {
            id: 'issues_encountered',
            type: 'text',
            category: 'functionality',
            question: 'Did you encounter any issues? Please describe them.',
            required: false
          }
        ],
        scales: [
          {
            name: 'satisfaction',
            type: 'satisfaction',
            min: 1,
            max: 10,
            labels: ['Very Dissatisfied', 'Dissatisfied', 'Neutral', 'Satisfied', 'Very Satisfied']
          },
          {
            name: 'ease',
            type: 'ease',
            min: 1,
            max: 10,
            labels: ['Very Difficult', 'Difficult', 'Neutral', 'Easy', 'Very Easy']
          }
        ]
      },
      reporting: {
        enabled: true,
        frequency: 'weekly',
        formats: ['html', 'pdf', 'json'],
        recipients: ['admin@rpm-platform.com', 'qa@rpm-platform.com'],
        templates: [
          {
            id: 'executive_summary',
            name: 'Executive Summary',
            description: 'High-level summary for stakeholders',
            sections: [
              {
                id: 'summary',
                title: 'Overall Summary',
                type: 'summary',
                content: {}
              },
              {
                id: 'key_metrics',
                title: 'Key Metrics',
                type: 'metrics',
                content: {}
              },
              {
                id: 'recommendations',
                title: 'Recommendations',
                type: 'recommendations',
                content: {}
              }
            ]
          },
          {
            id: 'detailed_report',
            name: 'Detailed Analysis',
            description: 'Comprehensive analysis for development team',
            sections: [
              {
                id: 'scenario_analysis',
                title: 'Scenario Analysis',
                type: 'metrics',
                content: {}
              },
              {
                id: 'user_feedback',
                title: 'User Feedback',
                type: 'feedback',
                content: {}
              },
              {
                id: 'issues',
                title: 'Issues and Bugs',
                type: 'issues',
                content: {}
              }
            ]
          }
        ]
      },
      notifications: {
        enabled: true,
        channels: ['email', 'slack'],
        triggers: [
          {
            event: 'test_completed',
            recipients: ['qa@rpm-platform.com'],
            message: 'UAT test session completed successfully'
          },
          {
            event: 'test_failed',
            recipients: ['dev@rpm-platform.com', 'qa@rpm-platform.com'],
            message: 'UAT test failed - immediate attention required'
          },
          {
            event: 'feedback_received',
            recipients: ['product@rpm-platform.com'],
            message: 'New user feedback received'
          }
        ]
      }
    };
  }

  // Start UAT session
  startSession(participantId: string, scenarioId: string): string {
    const sessionId = `uat_${Date.now()}`;
    const scenario = this.config.testScenarios.find(s => s.id === scenarioId);
    
    if (!scenario) {
      throw new Error(`Scenario ${scenarioId} not found`);
    }

    const session: UATSession = {
      id: sessionId,
      participantId,
      scenarioId,
      startTime: new Date().toISOString(),
      status: 'in_progress',
      results: [],
      feedback: [],
      screenshots: [],
      notes: ''
    };

    this.sessions.set(sessionId, session);
    this.currentSession = session;

    console.log(`🧪 Started UAT session: ${sessionId}`);
    console.log(`Participant: ${participantId}, Scenario: ${scenario.name}`);

    return sessionId;
  }

  // Complete test step
  completeStep(stepId: string, result: Partial<TestResult>): void {
    if (!this.currentSession) {
      throw new Error('No active UAT session');
    }

    const testResult: TestResult = {
      stepId,
      status: result.status || 'pass',
      actualResult: result.actualResult || '',
      expectedMatched: result.expectedMatched !== false,
      timeSpent: result.timeSpent || 0,
      confidence: result.confidence || 8,
      issues: result.issues || [],
      screenshot: result.screenshot
    };

    this.currentSession.results.push(testResult);
    console.log(`✅ Step completed: ${stepId} - ${testResult.status}`);
  }

  // Add feedback
  addFeedback(questionId: string, response: any): void {
    if (!this.currentSession) {
      throw new Error('No active UAT session');
    }

    const feedback: UserFeedback = {
      questionId,
      response,
      timestamp: new Date().toISOString()
    };

    this.currentSession.feedback.push(feedback);
    console.log(`📝 Feedback added: ${questionId}`);
  }

  // Add screenshot
  addScreenshot(stepId: string, url: string, description: string): void {
    if (!this.currentSession) {
      throw new Error('No active UAT session');
    }

    const screenshot: Screenshot = {
      id: `screenshot_${Date.now()}`,
      stepId,
      timestamp: new Date().toISOString(),
      url,
      description
    };

    this.currentSession.screenshots.push(screenshot);
    console.log(`📸 Screenshot added: ${stepId}`);
  }

  // Add notes
  addNotes(notes: string): void {
    if (!this.currentSession) {
      throw new Error('No active UAT session');
    }

    this.currentSession.notes += `\n[${new Date().toISOString()}] ${notes}`;
    console.log(`📝 Notes added`);
  }

  // Complete session
  completeSession(): void {
    if (!this.currentSession) {
      throw new Error('No active UAT session');
    }

    this.currentSession.endTime = new Date().toISOString();
    this.currentSession.status = 'completed';

    console.log(`✅ UAT session completed: ${this.currentSession.id}`);

    // Send notifications
    this.sendNotification('test_completed', {
      sessionId: this.currentSession.id,
      participantId: this.currentSession.participantId,
      scenarioId: this.currentSession.scenarioId
    });

    this.currentSession = null;
  }

  // Get session results
  getSession(sessionId: string): UATSession | null {
    return this.sessions.get(sessionId) || null;
  }

  // Get all sessions
  getAllSessions(): UATSession[] {
    return Array.from(this.sessions.values());
  }

  // Generate UAT report
  async generateReport(startDate?: string, endDate?: string): Promise<UATReport> {
    const sessions = this.getAllSessions();
    const filteredSessions = startDate || endDate
      ? sessions.filter(s => {
          const sessionDate = new Date(s.startTime);
          const start = startDate ? new Date(startDate) : new Date('1970-01-01');
          const end = endDate ? new Date(endDate) : new Date();
          return sessionDate >= start && sessionDate <= end;
        })
      : sessions;

    const report: UATReport = {
      id: `uat_report_${Date.now()}`,
      generatedAt: new Date().toISOString(),
      period: {
        start: startDate || 'All time',
        end: endDate || 'All time'
      },
      summary: this.generateSummary(filteredSessions),
      scenarios: this.generateScenarioReports(filteredSessions),
      participants: this.generateParticipantReports(filteredSessions),
      feedback: this.analyzeFeedback(filteredSessions),
      issues: this.identifyIssues(filteredSessions),
      recommendations: this.generateRecommendations(filteredSessions)
    };

    console.log(`📊 UAT report generated: ${report.id}`);
    return report;
  }

  // Generate summary
  private generateSummary(sessions: UATSession[]): UATSummary {
    const totalScenarios = this.config.testScenarios.length;
    const completedScenarios = sessions.filter(s => s.status === 'completed').length;
    const totalParticipants = this.config.participants.length;
    
    const successRate = completedScenarios > 0 
      ? sessions.filter(s => s.status === 'completed')
          .reduce((sum, s) => sum + (s.results.filter(r => r.status === 'pass').length / s.results.length), 0) / completedScenarios * 100
      : 0;

    const averageTime = sessions.length > 0
      ? sessions.reduce((sum, s) => sum + (Date.parse(s.endTime || s.startTime) - Date.parse(s.startTime)) / 60000, 0) / sessions.length
      : 0;

    const overallSatisfaction = this.calculateOverallSatisfaction(sessions);

    return {
      totalScenarios,
      completedScenarios,
      totalParticipants,
      successRate,
      averageTime,
      overallSatisfaction,
      keyFindings: this.generateKeyFindings(sessions)
    };
  }

  // Generate scenario reports
  private generateScenarioReports(sessions: UATSession[]): ScenarioReport[] {
    const scenarioReports: ScenarioReport[] = [];

    this.config.testScenarios.forEach(scenario => {
      const scenarioSessions = sessions.filter(s => s.scenarioId === scenario.id);
      const participants = scenarioSessions.length;
      
      if (participants > 0) {
        const successRate = scenarioSessions.reduce((sum, s) => 
          sum + (s.results.filter(r => r.status === 'pass').length / s.results.length), 0) / participants * 100;
        
        const averageTime = scenarioSessions.reduce((sum, s) => 
          sum + (Date.parse(s.endTime || s.startTime) - Date.parse(s.startTime)) / 60000, 0) / participants;

        const issues = scenarioSessions.flatMap(s => s.results.filter(r => r.status === 'fail').map(r => r.issues).flat());

        scenarioReports.push({
          scenarioId: scenario.id,
          scenarioName: scenario.name,
          participants,
          successRate,
          averageTime,
          issues,
          feedback: {}
        });
      }
    });

    return scenarioReports;
  }

  // Generate participant reports
  private generateParticipantReports(sessions: UATSession[]): ParticipantReport[] {
    const participantReports: ParticipantReport[] = [];

    this.config.participants.forEach(participant => {
      const participantSessions = sessions.filter(s => s.participantId === participant.id);
      const scenariosCompleted = participantSessions.length;
      
      if (scenariosCompleted > 0) {
        const successRate = participantSessions.reduce((sum, s) => 
          sum + (s.results.filter(r => r.status === 'pass').length / s.results.length), 0) / scenariosCompleted * 100;
        
        const averageTime = participantSessions.reduce((sum, s) => 
          sum + (Date.parse(s.endTime || s.startTime) - Date.parse(s.startTime)) / 60000, 0) / scenariosCompleted;

        const issues = participantSessions.flatMap(s => s.results.filter(r => r.status === 'fail').map(r => r.issues).flat());

        participantReports.push({
          participantId: participant.id,
          participantName: participant.name,
          scenariosCompleted,
          successRate,
          averageTime,
          feedback: {},
          issues
        });
      }
    });

    return participantReports;
  }

  // Analyze feedback
  private analyzeFeedback(sessions: UATSession[]): FeedbackAnalysis {
    const allFeedback = sessions.flatMap(s => s.feedback);
    
    const overallSatisfaction = this.calculateOverallSatisfaction(sessions);
    const categoryScores = this.calculateCategoryScores(allFeedback);
    const themes = this.identifyFeedbackThemes(allFeedback);
    const concerns = this.identifyConcerns(allFeedback);
    const suggestions = this.identifySuggestions(allFeedback);

    return {
      overallSatisfaction,
      categoryScores,
      themes,
      concerns,
      suggestions
    };
  }

  // Identify issues
  private identifyIssues(sessions: UATSession[]): IssueReport[] {
    const issues: IssueReport[] = [];
    const issueMap = new Map<string, any>();

    sessions.forEach(session => {
      session.results.forEach(result => {
        if (result.status === 'fail') {
          result.issues.forEach(issue => {
            if (!issueMap.has(issue)) {
              issueMap.set(issue, {
                description: issue,
                frequency: 0,
                affectedScenarios: [],
                reproductionSteps: [],
                suggestedFix: ''
              });
            }
            
            const issueData = issueMap.get(issue);
            issueData.frequency++;
            if (!issueData.affectedScenarios.includes(session.scenarioId)) {
              issueData.affectedScenarios.push(session.scenarioId);
            }
          });
        }
      });
    });

    issueMap.forEach((issueData, description) => {
      issues.push({
        id: `issue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        severity: this.determineIssueSeverity(issueData.frequency),
        category: this.categorizeIssue(description),
        description,
        frequency: issueData.frequency,
        affectedScenarios: issueData.affectedScenarios,
        reproductionSteps: [],
        suggestedFix: this.generateSuggestedFix(description)
      });
    });

    return issues.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }

  // Generate recommendations
  private generateRecommendations(sessions: UATSession[]): RecommendationReport[] {
    const recommendations: RecommendationReport[] = [];
    
    // Analyze common issues and generate recommendations
    const issues = this.identifyIssues(sessions);
    
    issues.forEach(issue => {
      if (issue.severity === 'critical' || issue.severity === 'high') {
        recommendations.push({
          id: `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          priority: issue.severity === 'critical' ? 'urgent' : 'high',
          category: issue.category,
          title: `Fix ${issue.description}`,
          description: `Address the critical issue: ${issue.description}`,
          impact: `This issue affects ${issue.frequency} test sessions across ${issue.affectedScenarios.length} scenarios`,
          effort: this.estimateEffort(issue.category),
          owner: 'Development Team',
          deadline: this.calculateDeadline(issue.severity)
        });
      }
    });

    // Add general recommendations based on feedback
    const feedbackAnalysis = this.analyzeFeedback(sessions);
    
    if (feedbackAnalysis.overallSatisfaction < 7) {
      recommendations.push({
        id: `rec_improve_satisfaction_${Date.now()}`,
        priority: 'high',
        category: 'ux',
        title: 'Improve User Satisfaction',
        description: 'Overall user satisfaction is below acceptable levels',
        impact: 'Low satisfaction may affect user adoption and retention',
        effort: 'medium',
        owner: 'UX Team',
        deadline: '2 weeks'
      });
    }

    return recommendations;
  }

  // Helper methods
  private calculateOverallSatisfaction(sessions: UATSession[]): number {
    const allFeedback = sessions.flatMap(s => s.feedback);
    const satisfactionQuestions = allFeedback.filter(f => 
      this.config.feedback.questions.find(q => q.id === f.questionId)?.category === 'satisfaction'
    );
    
    if (satisfactionQuestions.length === 0) return 0;
    
    const totalScore = satisfactionQuestions.reduce((sum, f) => sum + (f.response || 0), 0);
    return totalScore / satisfactionQuestions.length;
  }

  private calculateCategoryScores(feedback: UserFeedback[]): Record<string, number> {
    const scores: Record<string, number> = {};
    
    this.config.feedback.questions.forEach(question => {
      const responses = feedback.filter(f => f.questionId === question.id);
      if (responses.length > 0) {
        const totalScore = responses.reduce((sum, f) => sum + (f.response || 0), 0);
        scores[question.category] = totalScore / responses.length;
      }
    });
    
    return scores;
  }

  private identifyFeedbackThemes(feedback: UserFeedback[]): string[] {
    const themes: string[] = [];
    
    feedback.forEach(f => {
      if (f.response && typeof f.response === 'string') {
        const text = f.response.toLowerCase();
        
        if (text.includes('slow') || text.includes('performance')) {
          themes.push('Performance concerns');
        }
        if (text.includes('confusing') || text.includes('difficult')) {
          themes.push('Usability issues');
        }
        if (text.includes('bug') || text.includes('error') || text.includes('issue')) {
          themes.push('Technical issues');
        }
      }
    });
    
    return [...new Set(themes)];
  }

  private identifyConcerns(feedback: UserFeedback[]): string[] {
    return feedback
      .filter(f => f.sentiment === 'negative')
      .map(f => f.response || '')
      .filter(Boolean);
  }

  private identifySuggestions(feedback: UserFeedback[]): string[] {
    return feedback
      .filter(f => f.questionId === 'improvements')
      .map(f => f.response || '')
      .filter(Boolean);
  }

  private generateKeyFindings(sessions: UATSession[]): string[] {
    const findings: string[] = [];
    
    const successRate = sessions.reduce((sum, s) => 
      sum + (s.results.filter(r => r.status === 'pass').length / s.results.length), 0) / sessions.length * 100;
    
    if (successRate < 80) {
      findings.push('Overall success rate is below 80%');
    }
    
    const avgTime = sessions.reduce((sum, s) => 
      sum + (Date.parse(s.endTime || s.startTime) - Date.parse(s.startTime)) / 60000, 0) / sessions.length;
    
    if (avgTime > 30) {
      findings.push('Average test completion time is over 30 minutes');
    }
    
    return findings;
  }

  private determineIssueSeverity(frequency: number): 'critical' | 'high' | 'medium' | 'low' {
    if (frequency >= 10) return 'critical';
    if (frequency >= 5) return 'high';
    if (frequency >= 2) return 'medium';
    return 'low';
  }

  private categorizeIssue(description: string): string {
    const text = description.toLowerCase();
    
    if (text.includes('login') || text.includes('auth')) return 'Authentication';
    if (text.includes('load') || text.includes('slow')) return 'Performance';
    if (text.includes('button') || text.includes('click')) return 'UI/UX';
    if (text.includes('data') || text.includes('save')) return 'Data Management';
    
    return 'General';
  }

  private generateSuggestedFix(description: string): string {
    return `Address the reported issue: ${description}`;
  }

  private estimateEffort(category: string): 'low' | 'medium' | 'high' {
    const effortMap: Record<string, 'low' | 'medium' | 'high'> = {
      'Authentication': 'medium',
      'Performance': 'high',
      'UI/UX': 'medium',
      'Data Management': 'medium',
      'General': 'low'
    };
    
    return effortMap[category] || 'medium';
  }

  private calculateDeadline(severity: string): string {
    const date = new Date();
    
    switch (severity) {
      case 'critical':
        date.setDate(date.getDate() + 3);
        break;
      case 'high':
        date.setDate(date.getDate() + 7);
        break;
      case 'medium':
        date.setDate(date.getDate() + 14);
        break;
      case 'low':
        date.setDate(date.getDate() + 30);
        break;
    }
    
    return date.toISOString().split('T')[0];
  }

  // Send notification
  private sendNotification(trigger: string, _data: any): void {
    if (!this.config.notifications.enabled) return;
    
    const notificationTrigger = this.config.notifications.triggers.find(t => t.event === trigger);
    
    if (notificationTrigger) {
      console.log(`📧 Notification sent: ${notificationTrigger.message}`);
      // Would implement actual notification sending
    }
  }

  // Get configuration
  getConfig(): UATConfig {
    return { ...this.config };
  }

  // Update configuration
  updateConfig(newConfig: Partial<UATConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('📝 UAT configuration updated');
  }
}

// Initialize UAT system
export const initializeUserAcceptanceTesting = (config?: Partial<UATConfig>): UserAcceptanceTesting => {
  const uat = UserAcceptanceTesting.getInstance();
  if (config) {
    uat.updateConfig(config);
  }
  return uat;
};
