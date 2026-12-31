<?php

namespace App\Enums;

enum NotificationAction: string
{
    case ReviewAccount = 'review_account';
    case UpdateDestination = 'update_destination';
    case ViewLink = 'view_link';
}
