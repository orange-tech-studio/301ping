<?php

namespace App\Enums;

enum NotificationType: string
{
    case Login = 'login';
    case UnhealthyHyperlink = 'unhealthy_hyperlink';
    case VisitMilestone = 'visit_milestone';
}
