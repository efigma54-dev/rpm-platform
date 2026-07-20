param(
    [string]$Action = "status",
    [switch]$Force
)

function Show-Status {
    Write-Host ""
    Write-Host "RPM Monitoring Stack Status"
    Write-Host "-----------------------------"

    docker ps --filter "name=rpm"

    Write-Host ""
    Write-Host "Grafana:      http://localhost:3001"
    Write-Host "Prometheus:   http://localhost:9090"
    Write-Host "AlertManager: http://localhost:9093"
}

function Start-Stack {
    Write-Host ""
    Write-Host "Starting RPM monitoring stack..."

    docker start rpm-grafana
    docker start rpm-prometheus
    docker start rpm-alertmanager

    Write-Host ""
    Write-Host "Stack started."
}

function Stop-Stack {
    Write-Host ""
    Write-Host "Stopping RPM monitoring stack..."

    docker stop rpm-grafana
    docker stop rpm-prometheus
    docker stop rpm-alertmanager

    Write-Host ""
    Write-Host "Stack stopped."
}

function Cleanup-Environment {
    Write-Host ""
    Write-Host "Cleaning unused Docker resources..."

    docker system prune -f

    Write-Host ""
    Write-Host "Cleanup completed."
}

switch ($Action.ToLower()) {
    "status" {
        Show-Status
    }

    "start" {
        Start-Stack
    }

    "stop" {
        Stop-Stack
    }

    "cleanup" {
        Cleanup-Environment
    }

    default {
        Write-Host ""
        Write-Host "Usage:"
        Write-Host ".\manage-docker-environment.ps1 status"
        Write-Host ".\manage-docker-environment.ps1 start"
        Write-Host ".\manage-docker-environment.ps1 stop"
        Write-Host ".\manage-docker-environment.ps1 cleanup"
    }
}
