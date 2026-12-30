<?php

Schedule::command('hyperlinks:ping redirect')->twiceDaily()->sentryMonitor('hyperlinks-ping-redirect');
Schedule::command('hyperlinks:ping redirectPlus')->everyTwoHours()->sentryMonitor('hyperlinks-ping-redirect-plus');
Schedule::command('users:send-verification-reminders')->weekly()->sentryMonitor();
Schedule::command('hyperlinks:send-weekly-summary')->weeklyOn(1, '8:00')->sentryMonitor('hyperlinks-send-weekly-summary');
Schedule::command('premium-slug:sync')->daily()->sentryMonitor();
