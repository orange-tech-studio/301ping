@production
    <script>
        window.umamiBeforeSend = function (type, payload) {
            var path = new URL((payload && payload.url) || window.location.href, window.location.origin).pathname;

            return /^\/admin(\/|$)/.test(path) ? false : payload;
        };
    </script>
    <script defer src="https://cloud.umami.is/script.js" data-website-id="3c509567-0d86-4a80-bf53-a796c06d390a" data-before-send="umamiBeforeSend"></script>
@endproduction
