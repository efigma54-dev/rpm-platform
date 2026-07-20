# RPM Platform User Training Setup Script (Windows PowerShell)
# This script configures user training sessions and materials

param(
    [string]$TrainingPort = 3002
)

# Colors for output
$Colors = @{
    Red = "Red"
    Green = "Green"
    Yellow = "Yellow"
    Blue = "Blue"
    White = "White"
}

# Configuration
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$TrainingDir = Join-Path $ProjectRoot "training"
$LogFile = Join-Path $ProjectRoot "logs\rpm-platform-training-setup.log"

# Logging
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $LogMessage = "[$Timestamp] [$Level] $Message"
    Write-Host $LogMessage
    Add-Content -Path $LogFile -Value $LogMessage
}

Write-Host "🎓 RPM Platform User Training Setup" -ForegroundColor $Colors.Blue
Write-Host "========================================"
Write-Log "Starting training setup at $(Get-Date)"

# Function to create training directories
function New-TrainingDirectories {
    Write-Log "📁 Creating training directories..."
    
    $Directories = @(
        $TrainingDir,
        Join-Path $TrainingDir "materials",
        Join-Path $TrainingDir "videos",
        Join-Path $TrainingDir "quizzes",
        Join-Path $TrainingDir "certificates",
        Join-Path $TrainingDir "schedules",
        Join-Path $TrainingDir "feedback"
    )
    
    foreach ($Dir in $Directories) {
        if (-not (Test-Path $Dir)) {
            New-Item -ItemType Directory -Path $Dir -Force | Out-Null
            Write-Log "✅ Created directory: $Dir"
        } else {
            Write-Log "⚠️ Directory already exists: $Dir"
        }
    }
}

# Function to create training materials structure
function New-TrainingMaterials {
    Write-Log "📚 Creating training materials..."
    
    $TrainingModules = @{
        modules = @(
            @{
                id = "rpm-101"
                title = "RPM Platform Introduction"
                description = "Overview of the RPM Platform and its features"
                duration = "30 minutes"
                type = "video"
                role = @("all")
                prerequisites = @()
                objectives = @(
                    "Understand the RPM Platform purpose",
                    "Navigate the main interface",
                    "Identify key features"
                )
            }
            @{
                id = "patient-101"
                title = "Patient Portal Training"
                description = "Complete guide for patients using the RPM Platform"
                duration = "45 minutes"
                type = "interactive"
                role = @("patient")
                prerequisites = @("rpm-101")
                objectives = @(
                    "Register and set up patient account",
                    "Connect monitoring devices",
                    "View health data and trends",
                    "Communicate with healthcare providers"
                )
            }
            @{
                id = "doctor-101"
                title = "Doctor Dashboard Training"
                description = "Comprehensive training for doctors using the RPM Platform"
                duration = "60 minutes"
                type = "interactive"
                role = @("doctor")
                prerequisites = @("rpm-101")
                objectives = @(
                    "Navigate doctor dashboard",
                    "Review patient data and vitals",
                    "Manage appointments and consultations",
                    "Set up alerts and notifications"
                )
            }
            @{
                id = "nurse-101"
                title = "Nurse Portal Training"
                description = "Complete training for nurses using the RPM Platform"
                duration = "50 minutes"
                type = "interactive"
                role = @("nurse")
                prerequisites = @("rpm-101")
                objectives = @(
                    "Access nurse dashboard",
                    "Monitor patient vitals",
                    "Provide patient care",
                    "Coordinate with doctors"
                )
            }
            @{
                id = "admin-101"
                title = "Administrator Training"
                description = "System administration and management"
                duration = "90 minutes"
                type = "comprehensive"
                role = @("admin")
                prerequisites = @("rpm-101")
                objectives = @(
                    "User management and permissions",
                    "System configuration",
                    "Monitoring and maintenance",
                    "Security and compliance"
                )
            }
            @{
                id = "security-101"
                title = "Security and Compliance Training"
                description = "HIPAA compliance and data security"
                duration = "30 minutes"
                type = "mandatory"
                role = @("all")
                prerequisites = @("rpm-101")
                objectives = @(
                    "Understand HIPAA requirements",
                    "Protect patient data",
                    "Recognize security threats",
                    "Report security incidents"
                )
            }
            @{
                id = "mobile-101"
                title = "Mobile App Training"
                description = "Using the RPM Platform mobile application"
                duration = "25 minutes"
                type = "video"
                role = @("patient", "doctor", "nurse")
                prerequisites = @("rpm-101")
                objectives = @(
                    "Install and configure mobile app",
                    "Access features on mobile",
                    "Sync data across devices",
                    "Troubleshoot mobile issues"
                )
            }
        )
    }
    
    $ModulesPath = Join-Path $TrainingDir "materials\training-modules.json"
    $TrainingModules | ConvertTo-Json -Depth 10 | Out-File -FilePath $ModulesPath -Encoding UTF8
    Write-Log "✅ Training modules structure created"
}

# Function to create training schedules
function New-TrainingSchedules {
    Write-Log "📅 Creating training schedules..."
    
    $TrainingSchedules = @{
        schedules = @(
            @{
                id = "patient-onboarding"
                title = "Patient Onboarding Session"
                description = "Initial training for new patients"
                duration = "2 hours"
                maxParticipants = 20
                frequency = "weekly"
                day = "Monday"
                time = "10:00 AM"
                modules = @("rpm-101", "patient-101", "security-101")
                instructor = "Patient Coordinator"
                location = "Training Room A"
            }
            @{
                id = "doctor-training"
                title = "Doctor Training Session"
                description = "Comprehensive training for medical staff"
                duration = "3 hours"
                maxParticipants = 15
                frequency = "bi-weekly"
                day = "Wednesday"
                time = "2:00 PM"
                modules = @("rpm-101", "doctor-101", "security-101", "mobile-101")
                instructor = "Medical Director"
                location = "Training Room B"
            }
            @{
                id = "nurse-training"
                title = "Nurse Training Session"
                description = "Training for nursing staff"
                duration = "2.5 hours"
                maxParticipants = 25
                frequency = "weekly"
                day = "Thursday"
                time = "9:00 AM"
                modules = @("rpm-101", "nurse-101", "security-101", "mobile-101")
                instructor = "Head Nurse"
                location = "Training Room A"
            }
            @{
                id = "admin-training"
                title = "Administrator Training"
                description = "System administration training"
                duration = "4 hours"
                maxParticipants = 10
                frequency = "monthly"
                day = "First Friday"
                time = "1:00 PM"
                modules = @("admin-101", "security-101")
                instructor = "System Administrator"
                location = "Training Room C"
            }
            @{
                id = "refresher-course"
                title = "Platform Refresher Course"
                description = "Refresher training for existing users"
                duration = "1 hour"
                maxParticipants = 30
                frequency = "monthly"
                day = "Last Tuesday"
                time = "3:00 PM"
                modules = @("rpm-101", "security-101")
                instructor = "Training Coordinator"
                location = "Virtual"
            }
        )
    }
    
    $SchedulesPath = Join-Path $TrainingDir "schedules\training-schedule.json"
    $TrainingSchedules | ConvertTo-Json -Depth 10 | Out-File -FilePath $SchedulesPath -Encoding UTF8
    Write-Log "✅ Training schedules created"
}

# Function to create quiz templates
function New-QuizTemplates {
    Write-Log "📝 Creating quiz templates..."
    
    $QuizTemplates = @{
        quizzes = @(
            @{
                id = "rpm-basics-quiz"
                title = "RPM Platform Basics Quiz"
                module = "rpm-101"
                passingScore = 80
                timeLimit = 15
                questions = @(
                    @{
                        id = 1
                        type = "multiple-choice"
                        question = "What does RPM stand for?"
                        options = @(
                            "Remote Patient Monitoring",
                            "Rapid Patient Management",
                            "Real-time Patient Monitoring",
                            "Regional Patient Management"
                        )
                        correct = 0
                    }
                    @{
                        id = 2
                        type = "true-false"
                        question = "The RPM Platform allows real-time monitoring of patient vitals."
                        correct = $true
                    }
                    @{
                        id = 3
                        type = "multiple-choice"
                        question = "Which of the following are key features of the RPM Platform?"
                        options = @(
                            "Real-time vital signs monitoring",
                            "Secure messaging with healthcare providers",
                            "Appointment scheduling",
                            "All of the above"
                        )
                        correct = 3
                    }
                )
            }
            @{
                id = "security-quiz"
                title = "Security and Compliance Quiz"
                module = "security-101"
                passingScore = 90
                timeLimit = 20
                questions = @(
                    @{
                        id = 1
                        type = "multiple-choice"
                        question = "Which regulation protects patient health information?"
                        options = @(
                            "GDPR",
                            "HIPAA",
                            "CCPA",
                            "SOX"
                        )
                        correct = 1
                    }
                    @{
                        id = 2
                        type = "true-false"
                        question = "It's okay to share patient login information with family members."
                        correct = $false
                    }
                    @{
                        id = 3
                        type = "multiple-choice"
                        question = "What should you do if you suspect a security breach?"
                        options = @(
                            "Ignore it",
                            "Report it immediately",
                            "Try to fix it yourself",
                            "Tell a colleague"
                        )
                        correct = 1
                    }
                )
            }
        )
    }
    
    $QuizzesPath = Join-Path $TrainingDir "quizzes\quiz-templates.json"
    $QuizTemplates | ConvertTo-Json -Depth 10 | Out-File -FilePath $QuizzesPath -Encoding UTF8
    Write-Log "✅ Quiz templates created"
}

# Function to create training startup script
function New-TrainingStartup {
    Write-Log "🚀 Creating training startup script..."
    
    $StartupScript = @"
# RPM Platform Training Portal Startup Script (PowerShell)

Write-Host "Starting RPM Platform Training Portal..."

# Navigate to training directory
Set-Location "$TrainingDir"

# Start training portal (if implemented)
if (Test-Path "package.json") {
    npm start
} else {
    Write-Host "Training portal application not yet implemented."
    Write-Host "Training materials are available in: $TrainingDir\materials"
    Write-Host "Training schedules: $TrainingDir\schedules"
    Write-Host "Quiz templates: $TrainingDir\quizzes"
}
"@
    
    $StartupScriptPath = Join-Path $TrainingDir "start-training.ps1"
    $StartupScript | Out-File -FilePath $StartupScriptPath -Encoding UTF8
    Write-Log "✅ Training startup script created"
}

# Function to create training documentation
function New-TrainingDocumentation {
    Write-Log "📖 Creating training documentation..."
    
    $TrainingGuide = @"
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

- Training materials: `$TrainingDir\materials`
- Video tutorials: `$TrainingDir\videos`
- Quiz templates: `$TrainingDir\quizzes`
- Certificates: `$TrainingDir\certificates`
"@
    
    $GuidePath = Join-Path $TrainingDir "TRAINING_GUIDE.md"
    $TrainingGuide | Out-File -FilePath $GuidePath -Encoding UTF8
    Write-Log "✅ Training documentation created"
}

# Main execution
try {
    Write-Log "🚀 Starting RPM Platform User Training Setup"
    
    # Setup training infrastructure
    New-TrainingDirectories
    New-TrainingMaterials
    New-TrainingSchedules
    New-QuizTemplates
    New-TrainingStartup
    New-TrainingDocumentation
    
    Write-Host "🎉 RPM Platform User Training Setup Complete!" -ForegroundColor $Colors.Green
    Write-Host ""
    Write-Host "Training components created:"
    Write-Host "  📚 Training modules: $TrainingDir\materials"
    Write-Host "  📅 Training schedules: $TrainingDir\schedules"
    Write-Host "  📝 Quiz templates: $TrainingDir\quizzes"
    Write-Host "  🏆 Certificate templates: $TrainingDir\certificates"
    Write-Host "  💬 Feedback system: $TrainingDir\feedback"
    Write-Host "  📖 Training guide: $TrainingDir\TRAINING_GUIDE.md"
    Write-Host ""
    Write-Host "To start training portal:"
    Write-Host "  Set-Location $TrainingDir"
    Write-Host "  .\start-training.ps1"
    Write-Host ""
    Write-Host "Log file: $LogFile"
    
    Write-Log "🎉 RPM Platform User Training Setup Complete!"
}
catch {
    Write-Log "❌ Error: $($_.Exception.Message)"
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor $Colors.Red
    exit 1
}
