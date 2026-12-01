<?php

namespace App\Actions;

use chillerlan\QRCode\Common\EccLevel;
use chillerlan\QRCode\Output\QRGdImagePNG;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use GdImage;
use Illuminate\Support\Facades\Storage;

class GenerateQrCode
{
    public const string DISK = 'public';

    public const string DIRECTORY = 'qrcodes';

    public const string LOGO_PATH = 'android-chrome-192x192.png';

    public const int SCALE = 10;

    public const int LOGO_SPACE_MODULES = 13;

    /**
     * Generate and store a QR code PNG image in public storage, returning its public URL.
     */
    public function handle(string $shotSlug): string
    {
        $path = self::DIRECTORY . '/' . $shotSlug . '.png';
        $disk = Storage::disk(self::DISK);

        if (! $disk->exists($path)) {
            $qrCodePng = $this->generatePng(url('/' . $shotSlug));
            $disk->put($path, $qrCodePng);
        }

        return $disk->url($path);
    }

    /**
     * Generate the PNG binary content for the QR code with the centered logo.
     */
    protected function generatePng(string $url): string
    {
        $options = new QROptions([
            'outputInterface' => QRGdImagePNG::class,
            'outputBase64' => false,
            'scale' => self::SCALE,
            'eccLevel' => EccLevel::H,
            'addLogoSpace' => true,
            'logoSpaceWidth' => self::LOGO_SPACE_MODULES,
            'logoSpaceHeight' => self::LOGO_SPACE_MODULES,
            'returnResource' => true,
        ]);

        /** @var GdImage $qrImage */
        $qrImage = (new QRCode($options))->render($url);

        $logoPath = public_path(self::LOGO_PATH);

        if (file_exists($logoPath)) {
            $logoImage = imagecreatefrompng($logoPath);

            if ($logoImage !== false) {
                imagealphablending($qrImage, true);

                $qrWidth = imagesx($qrImage);
                $qrHeight = imagesy($qrImage);
                $logoWidth = imagesx($logoImage);
                $logoHeight = imagesy($logoImage);

                $targetWidth = self::LOGO_SPACE_MODULES * self::SCALE;
                $targetHeight = self::LOGO_SPACE_MODULES * self::SCALE;

                $dstX = (int) (($qrWidth - $targetWidth) / 2);
                $dstY = (int) (($qrHeight - $targetHeight) / 2);

                imagecopyresampled(
                    $qrImage,
                    $logoImage,
                    $dstX,
                    $dstY,
                    0,
                    0,
                    $targetWidth,
                    $targetHeight,
                    $logoWidth,
                    $logoHeight
                );

                imagedestroy($logoImage);
            }
        }

        ob_start();
        imagepng($qrImage);
        $pngData = (string) ob_get_clean();

        imagedestroy($qrImage);

        return $pngData;
    }

    public function __invoke(string $shotSlug): string
    {
        return $this->handle($shotSlug);
    }
}
