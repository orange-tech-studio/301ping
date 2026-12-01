<?php

namespace App\Actions;

use chillerlan\QRCode\Output\QRGdImagePNG;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Support\Facades\Storage;

class GenerateQrCode
{
    public const string DISK = 'public';

    public const string DIRECTORY = 'qrcodes';

    /**
     * Generate and store a QR code PNG image in public storage, returning its public URL.
     */
    public function handle(string $shotSlug): string
    {
        $path = self::DIRECTORY . '/' . $shotSlug . '.png';
        $disk = Storage::disk(self::DISK);

        if (! $disk->exists($path)) {
            $options = new QROptions([
                'outputInterface' => QRGdImagePNG::class,
                'outputBase64' => false,
                'scale' => 10,
            ]);

            $qrCodePng = new QRCode($options)->render(url('/' . $shotSlug));
            $disk->put($path, $qrCodePng);
        }

        return $disk->url($path);
    }

    public function __invoke(string $shotSlug): string
    {
        return $this->handle($shotSlug);
    }
}
