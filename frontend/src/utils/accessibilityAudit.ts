// Accessibility audit and user experience testing utilities
export interface AccessibilityAuditResult {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  violations: AccessibilityViolation[];
  recommendations: string[];
  wcagCompliance: WCAGCompliance;
  userExperienceMetrics: UXMetrics;
}

export interface AccessibilityViolation {
  severity: 'critical' | 'serious' | 'moderate' | 'minor';
  category: 'perceivable' | 'operable' | 'understandable' | 'robust';
  wcagCriterion: string;
  title: string;
  description: string;
  element: string;
  recommendation: string;
}

export interface WCAGCompliance {
  level: 'A' | 'AA' | 'AAA' | 'non-compliant';
  perceivable: number;
  operable: number;
  understandable: number;
  robust: number;
}

export interface UXMetrics {
  taskSuccessRate: number;
  timeOnTask: number;
  errorRate: number;
  satisfactionScore: number;
  learnabilityScore: number;
}

export class AccessibilityAuditor {
  private static instance: AccessibilityAuditor;
  private auditResults: AccessibilityAuditResult;

  static getInstance(): AccessibilityAuditor {
    if (!AccessibilityAuditor.instance) {
      AccessibilityAuditor.instance = new AccessibilityAuditor();
    }
    return AccessibilityAuditor.instance;
  }

  constructor() {
    this.auditResults = {
      score: 0,
      grade: 'F',
      violations: [],
      recommendations: [],
      wcagCompliance: {
        level: 'non-compliant',
        perceivable: 0,
        operable: 0,
        understandable: 0,
        robust: 0,
      },
      userExperienceMetrics: {
        taskSuccessRate: 0,
        timeOnTask: 0,
        errorRate: 0,
        satisfactionScore: 0,
        learnabilityScore: 0,
      },
    };
  }

  // Perform comprehensive accessibility audit
  async performAudit(): Promise<AccessibilityAuditResult> {
    console.log('♿ Starting Accessibility Audit');

    this.auditResults.violations = [];

    // WCAG 2.1 Principles
    this.checkPerceivablePrinciple();
    this.checkOperablePrinciple();
    this.checkUnderstandablePrinciple();
    this.checkRobustPrinciple();

    // User experience testing
    this.performUserExperienceTesting();

    // Calculate results
    this.calculateResults();

    console.log('✅ Accessibility Audit Completed');
    console.log(`Grade: ${this.auditResults.grade} (WCAG ${this.auditResults.wcagCompliance.level})`);

    return this.auditResults;
  }

  private checkPerceivablePrinciple(): void {
    const violations: AccessibilityViolation[] = [];

    // Check for alt text on images
    const images = document.querySelectorAll('img');
    images.forEach((img, index) => {
      if (!img.alt && img.alt !== '') {
        violations.push({
          severity: 'critical',
          category: 'perceivable',
          wcagCriterion: '1.1.1 Non-text Content',
          title: 'Missing alt text',
          description: `Image ${index + 1} is missing alt text`,
          element: `img[${index}]`,
          recommendation: 'Add descriptive alt text to all meaningful images',
        });
      }
    });

    // Check for color contrast
    const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button');
    textElements.forEach((element, index) => {
      const styles = window.getComputedStyle(element);
      const color = styles.color;
      const backgroundColor = styles.backgroundColor;

      // Simple contrast check (would need proper algorithm in production)
      if (color === backgroundColor) {
        violations.push({
          severity: 'critical',
          category: 'perceivable',
          wcagCriterion: '1.4.3 Contrast (Minimum)',
          title: 'Insufficient color contrast',
          description: `Text element has insufficient color contrast`,
          element: `${element.tagName.toLowerCase()}[${index}]`,
          recommendation: 'Ensure text has sufficient contrast against background (4.5:1 minimum)',
        });
      }
    });

    // Check for captions on videos
    const videos = document.querySelectorAll('video');
    videos.forEach((video, index) => {
      const hasCaptions = video.querySelector('track[kind="captions"]');
      if (!hasCaptions) {
        violations.push({
          severity: 'serious',
          category: 'perceivable',
          wcagCriterion: '1.2.2 Captions (Prerecorded)',
          title: 'Missing video captions',
          description: `Video ${index + 1} is missing captions`,
          element: `video[${index}]`,
          recommendation: 'Add captions to all video content',
        });
      }
    });

    // Check for responsive design
    const viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport) {
      violations.push({
        severity: 'serious',
        category: 'perceivable',
        wcagCriterion: '1.4.4 Resize text',
        title: 'Missing viewport meta tag',
        description: 'Page is missing viewport meta tag for responsive design',
        element: 'head',
        recommendation: 'Add viewport meta tag: <meta name="viewport" content="width=device-width, initial-scale=1">',
      });
    }

    this.auditResults.violations.push(...violations);
    this.auditResults.wcagCompliance.perceivable = this.calculatePrincipleScore(violations);
  }

  private checkOperablePrinciple(): void {
    const violations: AccessibilityViolation[] = [];

    // Check keyboard navigation
    const focusableElements = document.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length === 0) {
      violations.push({
        severity: 'critical',
        category: 'operable',
        wcagCriterion: '2.1.1 Keyboard',
        title: 'No keyboard accessible elements',
        description: 'Page has no keyboard-navigable elements',
        element: 'body',
        recommendation: 'Ensure all interactive elements are keyboard accessible',
      });
    }

    // Check for focus indicators
    focusableElements.forEach((element, index) => {
      const styles = window.getComputedStyle(element);
      const outline = styles.outline;
      const outlineOffset = styles.outlineOffset;

      if (outline === 'none' || outline === '0px') {
        violations.push({
          severity: 'serious',
          category: 'operable',
          wcagCriterion: '2.4.7 Focus Visible',
          title: 'Missing focus indicator',
          description: `Interactive element lacks visible focus indicator`,
          element: `${element.tagName.toLowerCase()}[${index}]`,
          recommendation: 'Add visible focus styles for all interactive elements',
        });
      }
    });

    // Check for skip links
    const skipLinks = document.querySelectorAll('a[href^="#"]');
    const hasSkipLink = Array.from(skipLinks).some(link => {
      const text = link.textContent?.toLowerCase() || '';
      return text.includes('skip') || text.includes('main');
    });

    if (!hasSkipLink) {
      violations.push({
        severity: 'moderate',
        category: 'operable',
        wcagCriterion: '2.4.1 Bypass Blocks',
        title: 'Missing skip navigation link',
        description: 'Page lacks skip navigation link for keyboard users',
        element: 'body',
        recommendation: 'Add skip link to main content',
      });
    }

    // Check for sufficient time limits
    const forms = document.querySelectorAll('form');
    forms.forEach((form, index) => {
      const timeLimitInputs = form.querySelectorAll('input[type="time"], input[maxlength]');
      if (timeLimitInputs.length > 0) {
        violations.push({
          severity: 'moderate',
          category: 'operable',
          wcagCriterion: '2.2.1 Timing Adjustable',
          title: 'Potential time limit issues',
          description: `Form ${index + 1} may have time limits without warnings`,
          element: `form[${index}]`,
          recommendation: 'Provide warnings and allow users to extend time limits',
        });
      }
    });

    this.auditResults.violations.push(...violations);
    this.auditResults.wcagCompliance.operable = this.calculatePrincipleScore(violations);
  }

  private checkUnderstandablePrinciple(): void {
    const violations: AccessibilityViolation[] = [];

    // Check for page language
    const html = document.documentElement;
    if (!html.lang) {
      violations.push({
        severity: 'critical',
        category: 'understandable',
        wcagCriterion: '3.1.1 Language of Page',
        title: 'Missing page language',
        description: 'HTML element is missing lang attribute',
        element: 'html',
        recommendation: 'Add lang attribute to HTML element (e.g., lang="en")',
      });
    }

    // Check for form labels
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach((input, index) => {
      const hasLabel = document.querySelector(`label[for="${input.id}"]`) ||
        input.getAttribute('aria-label') ||
        input.getAttribute('title');

      if (!hasLabel) {
        violations.push({
          severity: 'serious',
          category: 'understandable',
          wcagCriterion: '3.3.2 Labels or Instructions',
          title: 'Missing form label',
          description: `Form input is missing proper label`,
          element: `${input.tagName.toLowerCase()}[${index}]`,
          recommendation: 'Add proper labels to all form inputs',
        });
      }
    });

    // Check for error identification
    const errorElements = document.querySelectorAll('.error, .error-message, [role="alert"]');
    errorElements.forEach((element, index) => {
      if (!element.getAttribute('aria-live') && !element.getAttribute('role')) {
        violations.push({
          severity: 'moderate',
          category: 'understandable',
          wcagCriterion: '3.3.1 Error Identification',
          title: 'Error not properly announced',
          description: `Error message may not be announced to screen readers`,
          element: `.error[${index}]`,
          recommendation: 'Add aria-live or role="alert" to error messages',
        });
      }
    });

    // Check for consistent navigation
    const navElements = document.querySelectorAll('nav');
    if (navElements.length > 1) {
      violations.push({
        severity: 'minor',
        category: 'understandable',
        wcagCriterion: '3.2.3 Consistent Navigation',
        title: 'Multiple navigation areas',
        description: 'Page has multiple navigation areas that may be inconsistent',
        element: 'nav',
        recommendation: 'Ensure navigation is consistent across pages',
      });
    }

    this.auditResults.violations.push(...violations);
    this.auditResults.wcagCompliance.understandable = this.calculatePrincipleScore(violations);
  }

  private checkRobustPrinciple(): void {
    const violations: AccessibilityViolation[] = [];

    // Check for valid HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(document.documentElement.outerHTML, 'text/html');
    const parseErrors = doc.querySelector('parsererror');

    if (parseErrors) {
      violations.push({
        severity: 'serious',
        category: 'robust',
        wcagCriterion: '4.1.1 Parsing',
        title: 'HTML parsing errors',
        description: 'Page contains HTML parsing errors',
        element: 'html',
        recommendation: 'Fix HTML validation errors',
      });
    }

    // Check for ARIA usage
    const ariaElements = document.querySelectorAll('[aria-*]');
    ariaElements.forEach((element, index) => {
      const ariaInvalid = element.getAttribute('aria-invalid');
      if (ariaInvalid === 'true') {
        const hasError = element.closest('.error') || element.nextElementSibling?.classList.contains('error');
        if (!hasError) {
          violations.push({
            severity: 'moderate',
            category: 'robust',
            wcagCriterion: '4.1.3 Status Messages',
            title: 'ARIA invalid without error message',
            description: 'Element marked as invalid but no error message provided',
            element: `[aria-invalid="true"][${index}]`,
            recommendation: 'Provide error messages for elements marked as invalid',
          });
        }
      }
    });

    // Check for semantic HTML
    const semanticElements = ['header', 'main', 'nav', 'footer', 'section', 'article', 'aside'];
    const hasSemanticStructure = semanticElements.some(tag => document.querySelector(tag));

    if (!hasSemanticStructure) {
      violations.push({
        severity: 'moderate',
        category: 'robust',
        wcagCriterion: '4.1.2 Name, Role, Value',
        title: 'Missing semantic structure',
        description: 'Page lacks semantic HTML structure',
        element: 'body',
        recommendation: 'Use semantic HTML elements for better structure',
      });
    }

    this.auditResults.violations.push(...violations);
    this.auditResults.wcagCompliance.robust = this.calculatePrincipleScore(violations);
  }

  private performUserExperienceTesting(): void {
    // Simulate user experience metrics
    const metrics = this.auditResults.userExperienceMetrics;

    // Task success rate (based on accessibility violations)
    const criticalViolations = this.auditResults.violations.filter(v => v.severity === 'critical').length;
    metrics.taskSuccessRate = Math.max(0, 100 - (criticalViolations * 20));

    // Time on task (estimated based on page complexity)
    const interactiveElements = document.querySelectorAll('button, input, a').length;
    metrics.timeOnTask = Math.min(300, interactiveElements * 2); // Max 5 minutes

    // Error rate (based on form validation and error handling)
    const forms = document.querySelectorAll('form').length;
    const errorElements = document.querySelectorAll('.error').length;
    metrics.errorRate = forms > 0 ? (errorElements / forms) * 100 : 0;

    // Satisfaction score (based on overall accessibility)
    const totalViolations = this.auditResults.violations.length;
    metrics.satisfactionScore = Math.max(0, 100 - (totalViolations * 5));

    // Learnability score (based on consistency and clarity)
    const hasConsistentNavigation = document.querySelectorAll('nav').length > 0;
    const hasClearHeadings = document.querySelectorAll('h1, h2, h3, h4, h5, h6').length > 0;
    metrics.learnabilityScore = (hasConsistentNavigation ? 40 : 0) + (hasClearHeadings ? 40 : 0) + 20;
  }

  private calculatePrincipleScore(violations: AccessibilityViolation[]): number {
    const severityWeights = {
      critical: 25,
      serious: 15,
      moderate: 10,
      minor: 5,
    };

    let score = 100;
    violations.forEach((violation) => {
      score -= severityWeights[violation.severity];
    });

    return Math.max(0, score);
  }

  private calculateResults(): void {
    // Calculate overall WCAG compliance score
    const principleScores = [
      this.auditResults.wcagCompliance.perceivable,
      this.auditResults.wcagCompliance.operable,
      this.auditResults.wcagCompliance.understandable,
      this.auditResults.wcagCompliance.robust,
    ];

    const averageScore = principleScores.reduce((sum, score) => sum + score, 0) / principleScores.length;
    this.auditResults.score = Math.round(averageScore);

    // Determine WCAG compliance level
    if (this.auditResults.score >= 90) {
      this.auditResults.wcagCompliance.level = 'AAA';
    } else if (this.auditResults.score >= 80) {
      this.auditResults.wcagCompliance.level = 'AA';
    } else if (this.auditResults.score >= 70) {
      this.auditResults.wcagCompliance.level = 'A';
    } else {
      this.auditResults.wcagCompliance.level = 'non-compliant';
    }

    // Determine grade
    if (this.auditResults.score >= 90) this.auditResults.grade = 'A';
    else if (this.auditResults.score >= 80) this.auditResults.grade = 'B';
    else if (this.auditResults.score >= 70) this.auditResults.grade = 'C';
    else if (this.auditResults.score >= 60) this.auditResults.grade = 'D';
    else this.auditResults.grade = 'F';

    // Generate recommendations
    this.generateRecommendations();
  }

  private generateRecommendations(): void {
    this.auditResults.recommendations = [];

    // Critical violations
    const criticalVulns = this.auditResults.violations.filter(v => v.severity === 'critical');
    if (criticalVulns.length > 0) {
      this.auditResults.recommendations.push('Fix all critical accessibility violations immediately');
    }

    // WCAG compliance
    if (this.auditResults.wcagCompliance.level === 'non-compliant') {
      this.auditResults.recommendations.push('Achieve WCAG 2.1 AA compliance for better accessibility');
    }

    // User experience improvements
    if (this.auditResults.userExperienceMetrics.taskSuccessRate < 80) {
      this.auditResults.recommendations.push('Improve task completion rate through better accessibility');
    }

    // General recommendations
    this.auditResults.recommendations.push('Conduct regular accessibility testing with real users');
    this.auditResults.recommendations.push('Implement accessibility testing in CI/CD pipeline');
    this.auditResults.recommendations.push('Provide accessibility training for development team');
  }

  // Get audit results
  getAuditResults(): AccessibilityAuditResult {
    return { ...this.auditResults };
  }

  // Generate accessibility report
  generateReport(): string {
    const result = this.auditResults;

    let report = `# Accessibility Audit Report\n\n`;
    report += `**Grade:** ${result.grade} (${result.score}/100)\n\n`;
    report += `**WCAG Compliance:** Level ${result.wcagCompliance.level}\n\n`;

    report += `## Principle Scores\n\n`;
    report += `- Perceivable: ${result.wcagCompliance.perceivable}/100\n`;
    report += `- Operable: ${result.wcagCompliance.operable}/100\n`;
    report += `- Understandable: ${result.wcagCompliance.understandable}/100\n`;
    report += `- Robust: ${result.wcagCompliance.robust}/100\n\n`;

    report += `## Violations Found: ${result.violations.length}\n\n`;

    const groupedVulns = result.violations.reduce((groups, vuln) => {
      if (!groups[vuln.severity]) groups[vuln.severity] = [];
      groups[vuln.severity].push(vuln);
      return groups;
    }, {} as Record<string, AccessibilityViolation[]>);

    Object.entries(groupedVulns).forEach(([severity, vulns]) => {
      report += `### ${severity.toUpperCase()} (${vulns.length})\n`;
      vulns.forEach(vuln => {
        report += `- **${vuln.title}** (${vuln.wcagCriterion})\n`;
        report += `  - ${vuln.description}\n`;
        report += `  - Element: ${vuln.element}\n`;
        report += `  - Recommendation: ${vuln.recommendation}\n`;
      });
      report += '\n';
    });

    report += `## User Experience Metrics\n\n`;
    report += `- Task Success Rate: ${result.userExperienceMetrics.taskSuccessRate}%\n`;
    report += `- Time on Task: ${result.userExperienceMetrics.timeOnTask}s\n`;
    report += `- Error Rate: ${result.userExperienceMetrics.errorRate}%\n`;
    report += `- Satisfaction Score: ${result.userExperienceMetrics.satisfactionScore}/100\n`;
    report += `- Learnability Score: ${result.userExperienceMetrics.learnabilityScore}/100\n\n`;

    report += `## Recommendations\n\n`;
    result.recommendations.forEach(rec => {
      report += `- ${rec}\n`;
    });

    return report;
  }
}

// Initialize accessibility audit
export const initializeAccessibilityAudit = async (): Promise<AccessibilityAuditResult> => {
  const auditor = AccessibilityAuditor.getInstance();
  return await auditor.performAudit();
};

// Accessibility monitoring
export const setupAccessibilityMonitoring = (): void => {
  // Monitor for accessibility issues
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;

            // Check for new images without alt text
            if (element.tagName === 'IMG' && !element.getAttribute('alt')) {
              console.warn('New image without alt text detected:', element);
            }

            // Check for new form inputs without labels
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName)) {
              const hasLabel = document.querySelector(`label[for="${element.id}"]`) ||
                element.getAttribute('aria-label');
              if (!hasLabel) {
                console.warn('New form input without label detected:', element);
              }
            }
          }
        });
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // Monitor keyboard navigation
  let keyboardUser = false;

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      keyboardUser = true;
      document.body.classList.add('keyboard-user');
    }
  });

  document.addEventListener('mousedown', () => {
    keyboardUser = false;
    document.body.classList.remove('keyboard-user');
  });

  // Monitor focus management
  document.addEventListener('focus', (e) => {
    const element = e.target as HTMLElement;
    if (keyboardUser) {
      // Ensure focus is visible
      element.style.outline = '2px solid #0066cc';
      element.style.outlineOffset = '2px';
    }
  }, true);

  document.addEventListener('blur', (e) => {
    const element = e.target as HTMLElement;
    element.style.outline = '';
    element.style.outlineOffset = '';
  }, true);
};
