# RPM Platform User Training Setup Script (Windows PowerShell)
# This script configures user training sessions and materials

param(
    [string]$TrainingPort = 3002
)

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

Write-Host "RPM Platform User Training Setup"
Write-Host "========================================"
Write-Log "Starting training setup at $(Get-Date)"

# Function to create training directories
function New-TrainingDirectories {
    Write-Log "Creating training directories..."
    
    $Directories = @(
        $TrainingDir,
        (Join-Path $TrainingDir "materials"),
        (Join-Path $TrainingDir "videos"),
        (Join-Path $TrainingDir "quizzes"),
        (Join-Path $TrainingDir "certificates"),
        (Join-Path $TrainingDir "schedules"),
        (Join-Path $TrainingDir "feedback")
    )
    
    foreach ($Dir in $Directories) {
        if (-not (Test-Path $Dir)) {
            New-Item -ItemType Directory -Path $Dir -Force | Out-Null
            Write-Log "Created directory: $Dir"
        } else {
            Write-Log "Directory already exists: $Dir"
        }
    }
}

# Function to create training materials structure
function New-TrainingMaterials {
    Write-Log "Creating training materials..."
    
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
        )
    }
    
    $ModulesPath = Join-Path $TrainingDir "materials\training-modules.json"
    $TrainingModules | ConvertTo-Json -Depth 10 | Out-File -FilePath $ModulesPath -Encoding UTF8
    Write-Log "Training modules structure created"
}

# Function to create training schedules
function New-TrainingSchedules {
    Write-Log "Creating training schedules..."
    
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
        )
    }
    
    $SchedulesPath = Join-Path $TrainingDir "schedules\training-schedule.json"
    $TrainingSchedules | ConvertTo-Json -Depth 10 | Out-File -FilePath $SchedulesPath -Encoding UTF8
    Write-Log "Training schedules created"
}

# Function to create training documentation
function New-TrainingDocumentation {
    Write-Log "Creating training documentation..."
    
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

## Support

For training-related questions:
- Email: training@rpm-platform.com
- Phone: 1-800-RPM-HELP
- Live chat: Available in training portal

## Resources

- Training materials: $TrainingDir\materials
- Video tutorials: $TrainingDir\videos
- Quiz templates: $TrainingDir\quizzes
- Certificates: $TrainingDir\certificates
"@
    
    $GuidePath = Join-Path $TrainingDir "TRAINING_GUIDE.md"
    $TrainingGuide | Out-File -FilePath $GuidePath -Encoding UTF8
    Write-Log "Training documentation created"
}

# Main execution
try {
    Write-Log "Starting RPM Platform User Training Setup"
    
    # Setup training infrastructure
    New-TrainingDirectories
    New-TrainingMaterials
    New-TrainingSchedules
    New-TrainingDocumentation
    
    Write-Host "RPM Platform User Training Setup Complete!"
    Write-Host ""
    Write-Host "Training components created:"
    Write-Host "  Training modules: $TrainingDir\materials"
    Write-Host "  Training schedules: $TrainingDir\schedules"
    Write-Host "  Quiz templates: $TrainingDir\quizzes"
    Write-Host "  Certificate templates: $TrainingDir\certificates"
    Write-Host "  Feedback system: $TrainingDir\feedback"
    Write-Host "  Training guide: $TrainingDir\TRAINING_GUIDE.md"
    Write-Host ""
    Write-Host "Log file: $LogFile"
    
    Write-Log "RPM Platform User Training Setup Complete!"
}
catch {
    Write-Log "Error: $($_.Exception.Message)"
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
