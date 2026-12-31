<?php

namespace App\Enums;

enum NotificationSeverity: string
{
    case Critical = 'critical';
    case Information = 'information';
    case Success = 'success';
    case Warning = 'warning';
}
