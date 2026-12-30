<x-mail::message>
# New login to your 301 Ping account

Hi {{ $user->name }},

Your 301 Ping account was just used to sign in.

**Login details**

- **Date:** {{ $loginDetails['logged_in_at'] }}
- **IP address:** {{ $loginDetails['ip'] }}
- **Location:** {{ $loginDetails['location'] }}
- **Browser:** {{ $loginDetails['browser'] }}
- **Device:** {{ $loginDetails['device'] }}
- **Operating system:** {{ $loginDetails['operating_system'] }}
- **Sign-in method:** {{ $loginDetails['authentication_method'] }}

<x-mail::button :url="route('dashboard')">
Open your dashboard
</x-mail::button>

If this was not you, please secure your account by changing your password. Report any suspicious activity immediately on hello@301p.ing

Thanks,<br>
The 301 Ping team
</x-mail::message>
