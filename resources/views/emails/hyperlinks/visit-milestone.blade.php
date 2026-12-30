<x-mail::message>
# Your Short Link Reached a Milestone

Your short link **{{ url($hyperlink->shot_slug) }}** has reached **{{ $visits }} visits**.

**Destination URL:** {{ $hyperlink->url }}

The next milestone is **{{ $nextMilestone }} visits**.

<x-mail::button :url="route('links.show', $hyperlink->shot_slug)">
View link analytics
</x-mail::button>

Thanks for using 301 Ping.
</x-mail::message>