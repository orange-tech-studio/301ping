<x-mail::message>
# Your link just reached {{ $visits }} visits

That is a meaningful signal: people are using the link you created. Here is the latest snapshot.

<x-mail::panel>
<div style="text-align: center;">
    <div style="color: #e66054; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase;">
        Milestone reached
    </div>
    <div style="color: #111111; font-size: 42px; font-weight: 700; line-height: 1.1; margin: 8px 0 2px;">
        {{ number_format($visits) }}
    </div>
    <div style="color: #686868; font-size: 14px;">
        visits to your short link
    </div>
</div>
</x-mail::panel>

## Link snapshot

**Short link**<br>
{{ url($hyperlink->shot_slug) }}

**Destination**<br>
{{ $hyperlink->url }}

Your next milestone is **{{ number_format($nextMilestone) }} visits**. Keep sharing and check your analytics to see what is driving the momentum.

<x-mail::button :url="route('links.show', $hyperlink->shot_slug)">
View link analytics
</x-mail::button>

Thanks for using 301 Ping,<br>
The 301 Ping team
</x-mail::message>