#!/bin/bash

# RPM Platform User Training Setup Script
# This script configures user training sessions and materials

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
TRAINING_PORT=3002
TRAINING_DIR="/opt/rpm-platform/training"
LOG_FILE="../logs/rpm-platform-training-setup.log"

# Logging
exec > >(tee -a "$LOG_FILE")
exec 2>&1

echo -e "${BLUE}🎓 RPM Platform User Training Setup${NC}"
echo "========================================"
echo "Starting training setup at $(date)"

# Function to create training directories
create_training_directories() {
    echo -e "${BLUE}📁 Creating training directories...${NC}"
    
    directories=(
        "$TRAINING_DIR"
        "$TRAINING_DIR/materials"
        "$TRAINING_DIR/videos"
        "$TRAINING_DIR/quizzes"
        "$TRAINING_DIR/certificates"
        "$TRAINING_DIR/schedules"
        "$TRAINING_DIR/feedback"
    )
    
    for dir in "${directories[@]}"; do
        if [ ! -d "$dir" ]; then
            mkdir -p "$dir"
            chown $USER:$USER "$dir"
            echo -e "${GREEN}✅ Created directory: $dir${NC}"
        else
            echo -e "${YELLOW}⚠️  Directory already exists: $dir${NC}"
        fi
    done
}

# Function to create training materials structure
create_training_materials() {
    echo -e "${BLUE}📚 Creating training materials...${NC}"
    
    # Create training modules structure
    cat > "$TRAINING_DIR/materials/training-modules.json" << 'EOF'
{
  "modules": [
    {
      "id": "rpm-101",
      "title": "RPM Platform Introduction",
      "description": "Overview of the RPM Platform and its features",
      "duration": "30 minutes",
      "type": "video",
      "role": ["all"],
      "prerequisites": [],
      "objectives": [
        "Understand the RPM Platform purpose",
        "Navigate the main interface",
        "Identify key features"
      ]
    },
    {
      "id": "patient-101",
      "title": "Patient Portal Training",
      "description": "Complete guide for patients using the RPM Platform",
      "duration": "45 minutes",
      "type": "interactive",
      "role": ["patient"],
      "prerequisites": ["rpm-101"],
      "objectives": [
        "Register and set up patient account",
        "Connect monitoring devices",
        "View health data and trends",
        "Communicate with healthcare providers"
      ]
    },
    {
      "id": "doctor-101",
      "title": "Doctor Dashboard Training",
      "description": "Comprehensive training for doctors using the RPM Platform",
      "duration": "60 minutes",
      "type": "interactive",
      "role": ["doctor"],
      "prerequisites": ["rpm-101"],
      "objectives": [
        "Navigate doctor dashboard",
        "Review patient data and vitals",
        "Manage appointments and consultations",
        "Set up alerts and notifications"
      ]
    },
    {
      "id": "nurse-101",
      "title": "Nurse Portal Training",
      "description": "Complete training for nurses using the RPM Platform",
      "duration": "50 minutes",
      "type": "interactive",
      "role": ["nurse"],
      "prerequisites": ["rpm-101"],
      "objectives": [
        "Access nurse dashboard",
        "Monitor patient vitals",
        "Provide patient care",
        "Coordinate with doctors"
      ]
    },
    {
      "id": "admin-101",
      "title": "Administrator Training",
      "description": "System administration and management",
      "duration": "90 minutes",
      "type": "comprehensive",
      "role": ["admin"],
      "prerequisites": ["rpm-101"],
      "objectives": [
        "User management and permissions",
        "System configuration",
        "Monitoring and maintenance",
        "Security and compliance"
      ]
    },
    {
      "id": "security-101",
      "title": "Security and Compliance Training",
      "description": "HIPAA compliance and data security",
      "duration": "30 minutes",
      "type": "mandatory",
      "role": ["all"],
      "prerequisites": ["rpm-101"],
      "objectives": [
        "Understand HIPAA requirements",
        "Protect patient data",
        "Recognize security threats",
        "Report security incidents"
      ]
    },
    {
      "id": "mobile-101",
      "title": "Mobile App Training",
      "description": "Using the RPM Platform mobile application",
      "duration": "25 minutes",
      "type": "video",
      "role": ["patient", "doctor", "nurse"],
      "prerequisites": ["rpm-101"],
      "objectives": [
        "Install and configure mobile app",
        "Access features on mobile",
        "Sync data across devices",
        "Troubleshoot mobile issues"
      ]
    }
  ]
}
EOF

    echo -e "${GREEN}✅ Training modules structure created${NC}"
}

# Function to create training schedules
create_training_schedules() {
    echo -e "${BLUE}📅 Creating training schedules...${NC}"
    
    cat > "$TRAINING_DIR/schedules/training-schedule.json" << 'EOF'
{
  "schedules": [
    {
      "id": "patient-onboarding",
      "title": "Patient Onboarding Session",
      "description": "Initial training for new patients",
      "duration": "2 hours",
      "maxParticipants": 20,
      "frequency": "weekly",
      "day": "Monday",
      "time": "10:00 AM",
      "modules": ["rpm-101", "patient-101", "security-101"],
      "instructor": "Patient Coordinator",
      "location": "Training Room A"
    },
    {
      "id": "doctor-training",
      "title": "Doctor Training Session",
      "description": "Comprehensive training for medical staff",
      "duration": "3 hours",
      "maxParticipants": 15,
      "frequency": "bi-weekly",
      "day": "Wednesday",
      "time": "2:00 PM",
      "modules": ["rpm-101", "doctor-101", "security-101", "mobile-101"],
      "instructor": "Medical Director",
      "location": "Training Room B"
    },
    {
      "id": "nurse-training",
      "title": "Nurse Training Session",
      "description": "Training for nursing staff",
      "duration": "2.5 hours",
      "maxParticipants": 25,
      "frequency": "weekly",
      "day": "Thursday",
      "time": "9:00 AM",
      "modules": ["rpm-101", "nurse-101", "security-101", "mobile-101"],
      "instructor": "Head Nurse",
      "location": "Training Room A"
    },
    {
      "id": "admin-training",
      "title": "Administrator Training",
      "description": "System administration training",
      "duration": "4 hours",
      "maxParticipants": 10,
      "frequency": "monthly",
      "day": "First Friday",
      "time": "1:00 PM",
      "modules": ["admin-101", "security-101"],
      "instructor": "System Administrator",
      "location": "Training Room C"
    },
    {
      "id": "refresher-course",
      "title": "Platform Refresher Course",
      "description": "Refresher training for existing users",
      "duration": "1 hour",
      "maxParticipants": 30,
      "frequency": "monthly",
      "day": "Last Tuesday",
      "time": "3:00 PM",
      "modules": ["rpm-101", "security-101"],
      "instructor": "Training Coordinator",
      "location": "Virtual"
    }
  ]
}
EOF

    echo -e "${GREEN}✅ Training schedules created${NC}"
}

# Function to create quiz templates
create_quiz_templates() {
    echo -e "${BLUE}📝 Creating quiz templates...${NC}"
    
    cat > "$TRAINING_DIR/quizzes/quiz-templates.json" << 'EOF'
{
  "quizzes": [
    {
      "id": "rpm-basics-quiz",
      "title": "RPM Platform Basics Quiz",
      "module": "rpm-101",
      "passingScore": 80,
      "timeLimit": 15,
      "questions": [
        {
          "id": 1,
          "type": "multiple-choice",
          "question": "What does RPM stand for?",
          "options": [
            "Remote Patient Monitoring",
            "Rapid Patient Management",
            "Real-time Patient Monitoring",
            "Regional Patient Management"
          ],
          "correct": 0
        },
        {
          "id": 2,
          "type": "true-false",
          "question": "The RPM Platform allows real-time monitoring of patient vitals.",
          "correct": true
        },
        {
          "id": 3,
          "type": "multiple-choice",
          "question": "Which of the following are key features of the RPM Platform?",
          "options": [
            "Real-time vital signs monitoring",
            "Secure messaging with healthcare providers",
            "Appointment scheduling",
            "All of the above"
          ],
          "correct": 3
        }
      ]
    },
    {
      "id": "security-quiz",
      "title": "Security and Compliance Quiz",
      "module": "security-101",
      "passingScore": 90,
      "timeLimit": 20,
      "questions": [
        {
          "id": 1,
          "type": "multiple-choice",
          "question": "Which regulation protects patient health information?",
          "options": [
            "GDPR",
            "HIPAA",
            "CCPA",
            "SOX"
          ],
          "correct": 1
        },
        {
          "id": 2,
          "type": "true-false",
          "question": "It's okay to share patient login information with family members.",
          "correct": false
        },
        {
          "id": 3,
          "type": "multiple-choice",
          "question": "What should you do if you suspect a security breach?",
          "options": [
            "Ignore it",
            "Report it immediately",
            "Try to fix it yourself",
            "Tell a colleague"
          ],
          "correct": 1
        }
      ]
    }
  ]
}
EOF

    echo -e "${GREEN}✅ Quiz templates created${NC}"
}

# Function to create certificate templates
create_certificate_templates() {
    echo -e "${BLUE}🏆 Creating certificate templates...${NC}"
    
    cat > "$TRAINING_DIR/certificates/certificate-templates.json" << 'EOF'
{
  "templates": [
    {
      "id": "rpm-basics-cert",
      "title": "RPM Platform Basics Certificate",
      "description": "Awarded for successful completion of RPM Platform basics training",
      "modules": ["rpm-101"],
      "validity": "1 year",
      "template": "certificate-template.html"
    },
    {
      "id": "patient-cert",
      "title": "Patient Portal Certification",
      "description": "Awarded for successful completion of patient portal training",
      "modules": ["rpm-101", "patient-101", "security-101"],
      "validity": "2 years",
      "template": "certificate-template.html"
    },
    {
      "id": "doctor-cert",
      "title": "Doctor Dashboard Certification",
      "description": "Awarded for successful completion of doctor dashboard training",
      "modules": ["rpm-101", "doctor-101", "security-101", "mobile-101"],
      "validity": "2 years",
      "template": "certificate-template.html"
    },
    {
      "id": "nurse-cert",
      "title": "Nurse Portal Certification",
      "description": "Awarded for successful completion of nurse portal training",
      "modules": ["rpm-101", "nurse-101", "security-101", "mobile-101"],
      "validity": "2 years",
      "template": "certificate-template.html"
    },
    {
      "id": "admin-cert",
      "title": "Administrator Certification",
      "description": "Awarded for successful completion of administrator training",
      "modules": ["admin-101", "security-101"],
      "validity": "1 year",
      "template": "certificate-template.html"
    }
  ]
}
EOF

    # Create HTML certificate template
    cat > "$TRAINING_DIR/certificates/certificate-template.html" << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RPM Platform Certificate</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .certificate {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            text-align: center;
            position: relative;
        }
        .certificate::before {
            content: '';
            position: absolute;
            top: 10px;
            left: 10px;
            right: 10px;
            bottom: 10px;
            border: 2px solid #gold;
            border-radius: 5px;
        }
        .title {
            font-size: 36px;
            color: #2c3e50;
            margin-bottom: 20px;
            font-weight: bold;
        }
        .subtitle {
            font-size: 18px;
            color: #7f8c8d;
            margin-bottom: 30px;
        }
        .recipient {
            font-size: 24px;
            color: #2c3e50;
            margin: 20px 0;
            font-weight: bold;
            border-bottom: 2px solid #3498db;
            display: inline-block;
            padding: 0 20px;
        }
        .description {
            font-size: 16px;
            color: #34495e;
            margin: 20px 0;
            line-height: 1.6;
        }
        .date {
            font-size: 14px;
            color: #7f8c8d;
            margin-top: 30px;
        }
        .signature {
            margin-top: 40px;
            display: flex;
            justify-content: space-around;
        }
        .signature-line {
            width: 200px;
            border-top: 1px solid #34495e;
            padding-top: 5px;
            font-size: 12px;
            color: #7f8c8d;
        }
    </style>
</head>
<body>
    <div class="certificate">
        <div class="title">Certificate of Completion</div>
        <div class="subtitle">RPM Platform Training Program</div>
        
        <div>This is to certify that</div>
        <div class="recipient">{{RECIPIENT_NAME}}</div>
        
        <div class="description">
            has successfully completed the training module<br>
            <strong>{{MODULE_NAME}}</strong><br>
            on {{COMPLETION_DATE}}
        </div>
        
        <div class="date">Certificate ID: {{CERTIFICATE_ID}}</div>
        
        <div class="signature">
            <div class="signature-line">
                Training Coordinator<br>
                {{INSTRUCTOR_NAME}}
            </div>
            <div class="signature-line">
                Date<br>
                {{ISSUE_DATE}}
            </div>
        </div>
    </div>
</body>
</html>
EOF

    echo -e "${GREEN}✅ Certificate templates created${NC}"
}

# Function to create feedback system
create_feedback_system() {
    echo -e "${BLUE}💬 Creating feedback system...${NC}"
    
    cat > "$TRAINING_DIR/feedback/feedback-form.json" << 'EOF'
{
  "feedbackForm": {
    "title": "Training Session Feedback",
    "description": "Please provide feedback on your training experience",
    "sections": [
      {
        "id": "overall",
        "title": "Overall Experience",
        "questions": [
          {
            "id": "rating",
            "type": "rating",
            "question": "How would you rate your overall training experience?",
            "scale": 5,
            "required": true
          },
          {
            "id": "recommend",
            "type": "yes-no",
            "question": "Would you recommend this training to others?",
            "required": true
          }
        ]
      },
      {
        "id": "content",
        "title": "Training Content",
        "questions": [
          {
            "id": "relevance",
            "type": "rating",
            "question": "How relevant was the content to your role?",
            "scale": 5,
            "required": true
          },
          {
            "id": "clarity",
            "type": "rating",
            "question": "How clear was the presented information?",
            "scale": 5,
            "required": true
          },
          {
            "id": "pace",
            "type": "rating",
            "question": "How was the pace of the training?",
            "scale": 5,
            "required": true
          }
        ]
      },
      {
        "id": "instructor",
        "title": "Instructor Performance",
        "questions": [
          {
            "id": "knowledge",
            "type": "rating",
            "question": "How knowledgeable was the instructor?",
            "scale": 5,
            "required": true
          },
          {
            "id": "engagement",
            "type": "rating",
            "question": "How engaging was the instructor?",
            "scale": 5,
            "required": true
          }
        ]
      },
      {
        "id": "comments",
        "title": "Additional Comments",
        "questions": [
          {
            "id": "liked",
            "type": "text",
            "question": "What did you like most about the training?",
            "required": false
          },
          {
            "id": "improve",
            "type": "text",
            "question": "What could be improved?",
            "required": false
          },
          {
            "id": "suggestions",
            "type": "text",
            "question": "Any additional suggestions?",
            "required": false
          }
        ]
      }
    ]
  }
}
EOF

    echo -e "${GREEN}✅ Feedback system created${NC}"
}

# Function to create training portal configuration
create_training_portal() {
    echo -e "${BLUE}🌐 Creating training portal configuration...${NC}"
    
    cat > "$TRAINING_DIR/training-portal.json" << 'EOF'
{
  "portal": {
    "title": "RPM Platform Training Portal",
    "version": "1.0.0",
    "settings": {
      "allowSelfEnrollment": true,
      "requireApproval": false,
      "sendReminders": true,
      "reminderDays": [1, 3, 7],
      "certificateEnabled": true,
      "feedbackRequired": true,
      "maxRetries": 3
    },
    "navigation": [
      {
        "id": "dashboard",
        "title": "Dashboard",
        "icon": "home",
        "role": ["all"]
      },
      {
        "id": "courses",
        "title": "Courses",
        "icon": "book",
        "role": ["all"]
      },
      {
        "id": "schedule",
        "title": "Schedule",
        "icon": "calendar",
        "role": ["all"]
      },
      {
        "id": "certificates",
        "title": "Certificates",
        "icon": "award",
        "role": ["all"]
      },
      {
        "id": "admin",
        "title": "Administration",
        "icon": "settings",
        "role": ["admin"]
      }
    ],
    "theme": {
      "primaryColor": "#3498db",
      "secondaryColor": "#2ecc71",
      "fontFamily": "Arial, sans-serif",
      "logo": "/assets/rpm-logo.png"
    }
  }
}
EOF

    echo -e "${GREEN}✅ Training portal configuration created${NC}"
}

# Function to create training startup script
create_training_startup() {
    echo -e "${BLUE}🚀 Creating training startup script...${NC}"
    
    cat > "$TRAINING_DIR/start-training.sh" << 'EOF'
#!/bin/bash

# RPM Platform Training Portal Startup Script

echo "Starting RPM Platform Training Portal..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Navigate to training directory
cd /opt/rpm-platform/training

# Start training portal (if implemented)
if [ -f "package.json" ]; then
    npm start
else
    echo "Training portal application not yet implemented."
    echo "Training materials are available in: /opt/rpm-platform/training/materials"
    echo "Training schedules: /opt/rpm-platform/training/schedules"
    echo "Quiz templates: /opt/rpm-platform/training/quizzes"
fi
EOF

    chmod +x "$TRAINING_DIR/start-training.sh"
    echo -e "${GREEN}✅ Training startup script created${NC}"
}

# Function to create training documentation
create_training_documentation() {
    echo -e "${BLUE}📖 Creating training documentation...${NC}"
    
    cat > "$TRAINING_DIR/TRAINING_GUIDE.md" << 'EOF'
# RPM Platform Training Guide

## Overview

This guide provides comprehensive information about the RPM Platform training program for all user roles.

## Training Modules

### 1. RPM Platform Introduction (rpm-101)
- **Duration**: 30 minutes
- **Audience**: All users
- **Objectives**: 
  - Understand the RPM Platform purpose
  - Navigate the main interface
  - Identify key features

### 2. Patient Portal Training (patient-101)
- **Duration**: 45 minutes
- **Audience**: Patients
- **Prerequisites**: rpm-101
- **Objectives**:
  - Register and set up patient account
  - Connect monitoring devices
  - View health data and trends
  - Communicate with healthcare providers

### 3. Doctor Dashboard Training (doctor-101)
- **Duration**: 60 minutes
- **Audience**: Doctors
- **Prerequisites**: rpm-101
- **Objectives**:
  - Navigate doctor dashboard
  - Review patient data and vitals
  - Manage appointments and consultations
  - Set up alerts and notifications

### 4. Nurse Portal Training (nurse-101)
- **Duration**: 50 minutes
- **Audience**: Nurses
- **Prerequisites**: rpm-101
- **Objectives**:
  - Access nurse dashboard
  - Monitor patient vitals
  - Provide patient care
  - Coordinate with doctors

### 5. Administrator Training (admin-101)
- **Duration**: 90 minutes
- **Audience**: Administrators
- **Prerequisites**: rpm-101
- **Objectives**:
  - User management and permissions
  - System configuration
  - Monitoring and maintenance
  - Security and compliance

### 6. Security and Compliance Training (security-101)
- **Duration**: 30 minutes
- **Audience**: All users
- **Prerequisites**: rpm-101
- **Objectives**:
  - Understand HIPAA requirements
  - Protect patient data
  - Recognize security threats
  - Report security incidents

### 7. Mobile App Training (mobile-101)
- **Duration**: 25 minutes
- **Audience**: Patients, Doctors, Nurses
- **Prerequisites**: rpm-101
- **Objectives**:
  - Install and configure mobile app
  - Access features on mobile
  - Sync data across devices
  - Troubleshoot mobile issues

## Training Schedule

### Weekly Sessions
- **Patient Onboarding**: Mondays, 10:00 AM
- **Nurse Training**: Thursdays, 9:00 AM

### Bi-Weekly Sessions
- **Doctor Training**: Wednesdays, 2:00 PM

### Monthly Sessions
- **Administrator Training**: First Friday, 1:00 PM
- **Refresher Course**: Last Tuesday, 3:00 PM

## Certification

Participants who complete training modules and pass quizzes will receive certificates valid for:

- **Basic Training**: 1 year
- **Role-Specific Training**: 2 years
- **Security Training**: 1 year

## Assessment

### Quizzes
- Passing score: 80% (90% for security training)
- Time limits: 15-20 minutes
- Maximum retries: 3

### Feedback
- Feedback is required after each training session
- Used to improve training quality
- Anonymous options available

## Support

For training-related questions:
- Email: training@rpm-platform.com
- Phone: 1-800-RPM-HELP
- Live chat: Available in training portal

## Resources

- Training materials: `/opt/rpm-platform/training/materials`
- Video tutorials: `/opt/rpm-platform/training/videos`
- Quiz templates: `/opt/rpm-platform/training/quizzes`
- Certificates: `/opt/rpm-platform/training/certificates`
EOF

    echo -e "${GREEN}✅ Training documentation created${NC}"
}

# Function to setup training environment
setup_training_environment() {
    echo -e "${BLUE}🔧 Setting up training environment...${NC}"
    
    # Create training environment file
    cat > "$TRAINING_DIR/.env" << 'EOF'
# RPM Platform Training Environment Configuration

TRAINING_PORT=3002
TRAINING_DB_URL=postgresql://localhost:5432/rpm_training
TRAINING_REDIS_URL=redis://localhost:6379/1

# Email configuration for training notifications
SMTP_HOST=localhost
SMTP_PORT=587
SMTP_USER=training@rpm-platform.com
SMTP_PASS=training_password

# File upload settings
MAX_FILE_SIZE=50MB
ALLOWED_FILE_TYPES=pdf,doc,docx,ppt,pptx,mp4,avi

# Security settings
JWT_SECRET=your_jwt_secret_here
SESSION_SECRET=your_session_secret_here

# Monitoring
TRAINING_MONITORING_ENABLED=true
METRICS_PORT=3003
EOF

    echo -e "${GREEN}✅ Training environment configured${NC}"
}

# Main execution
main() {
    echo -e "${BLUE}🚀 Starting RPM Platform User Training Setup${NC}"
    
    # Setup training infrastructure
    create_training_directories
    create_training_materials
    create_training_schedules
    create_quiz_templates
    create_certificate_templates
    create_feedback_system
    create_training_portal
    create_training_startup
    create_training_documentation
    setup_training_environment
    
    echo -e "${GREEN}🎉 RPM Platform User Training Setup Complete!${NC}"
    echo ""
    echo "Training components created:"
    echo "  📚 Training modules: $TRAINING_DIR/materials"
    echo "  📅 Training schedules: $TRAINING_DIR/schedules"
    echo "  📝 Quiz templates: $TRAINING_DIR/quizzes"
    echo "  🏆 Certificate templates: $TRAINING_DIR/certificates"
    echo "  💬 Feedback system: $TRAINING_DIR/feedback"
    echo "  📖 Training guide: $TRAINING_DIR/TRAINING_GUIDE.md"
    echo ""
    echo "To start training portal:"
    echo "  cd $TRAINING_DIR"
    echo "  ./start-training.sh"
    echo ""
    echo "Log file: $LOG_FILE"
}

# Run main function
main "$@"
