@php
    $totalVisits = collect($links)->sum('visits');
    $linkCount = count($links);
@endphp

<x-mail::message>
# Your week in links

Here is the latest movement across the links you created or visited this week.

<x-mail::panel>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width: 100%;">
    <tr>
        <td width="50%" style="padding: 0 18px 0 0; vertical-align: top;">
            <div style="color: #b53e35; font-size: 30px; font-weight: 700; line-height: 1.1;">
                {{ number_format($totalVisits) }}
            </div>
            <div style="color: #6b675f; font-size: 13px; line-height: 1.5; margin-top: 5px;">
                total visits
            </div>
        </td>
        <td width="50%" style="border-left: 1px solid #d7d4cc; padding: 0 0 0 18px; vertical-align: top;">
            <div style="color: #101a2d; font-size: 30px; font-weight: 700; line-height: 1.1;">
                {{ number_format($linkCount) }}
            </div>
            <div style="color: #6b675f; font-size: 13px; line-height: 1.5; margin-top: 5px;">
                links in motion
            </div>
        </td>
    </tr>
</table>
</x-mail::panel>

## Link activity

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%; margin: 8px 0 28px;">
    <thead>
        <tr>
            <th align="left" style="border-bottom: 1px solid #d7d4cc; color: #101a2d; font-size: 12px; padding: 0 8px 9px 0;">
                Short link
            </th>
            <th align="right" style="border-bottom: 1px solid #d7d4cc; color: #101a2d; font-size: 12px; padding: 0 0 9px 8px;">
                Visits
            </th>
            <th align="right" style="border-bottom: 1px solid #d7d4cc; color: #101a2d; font-size: 12px; padding: 0 0 9px 8px;">
                Last visit
            </th>
        </tr>
    </thead>
    <tbody>
        @foreach ($links as $link)
            <tr>
                <td style="border-bottom: 1px solid #d7d4cc; padding: 13px 8px 13px 0;">
                    <a href="{{ $link['short_url'] }}" style="color: #b53e35; font-size: 14px; font-weight: 700; text-decoration: none;">
                        {{ $link['slug'] }}
                    </a>
                    <div style="color: #6b675f; font-size: 12px; margin-top: 3px;">
                        Created: {{ $link['created_at'] }}
                    </div>
                </td>
                <td align="right" style="border-bottom: 1px solid #d7d4cc; color: #101a2d; font-size: 14px; font-weight: 700; padding: 13px 0 13px 8px; vertical-align: top;">
                    {{ number_format($link['visits']) }}
                </td>
                <td align="right" style="border-bottom: 1px solid #d7d4cc; color: #6b675f; font-size: 13px; padding: 13px 0 13px 8px; vertical-align: top;">
                    {{ $link['last_visit'] }}
                </td>
            </tr>
        @endforeach
    </tbody>
</table>

<x-mail::button :url="route('dashboard')">
Open your dashboard
</x-mail::button>

Keep an eye on what is gaining traction, and use your dashboard to see the full story.

Thanks for using 301 Ping,<br>
The 301 Ping team
</x-mail::message>
