<?php

Schedule::command('hyperlinks:ping redirect')->twiceDaily();
Schedule::command('hyperlinks:ping redirectPlus')->everyTwoHours();
Schedule::command('users:send-verification-reminders')->daily();
Schedule::command('premium-slug:sync')->daily();
