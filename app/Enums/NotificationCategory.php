<?php

namespace App\Enums;

enum NotificationCategory: string
{
    case AccountSecurity = 'account_security';
    case LinkHealth = 'link_health';
    case Links = 'links';
    case General = 'general';
}
