<?php

namespace App\Enums;

enum NotificationResourceType: string
{
    case Account = 'account';
    case ShortLink = 'short_link';
}
