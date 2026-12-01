<?php

namespace App\Enums;

enum Source: string
{
    case Api = 'api';
    case Web = 'web';
    case Extension = 'extension';
}
