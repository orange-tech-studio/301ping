<?php

Schedule::command('hyperlinks:ping redirect')->twiceDaily();
Schedule::command('hyperlinks:ping redirectPlus')->everyTwoHours();
Schedule::command('users:send-verification-reminders')->weekly();
Schedule::command('premium-slug:sync')->daily();
