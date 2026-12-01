<?php

namespace Tests\Unit\Actions;

use App\Actions\GenerateQrCode;
use chillerlan\QRCode\QRCode;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class GenerateQrCodeTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(GenerateQrCode::DISK);
    }

    public function test_it_generates_and_stores_scannable_qr_code_for_short_slug(): void
    {
        $generator = new GenerateQrCode;
        $slug = 'aqU';

        $url = $generator->handle($slug);

        $path = GenerateQrCode::DIRECTORY . '/' . $slug . '.png';
        Storage::disk(GenerateQrCode::DISK)->assertExists($path);

        $pngData = Storage::disk(GenerateQrCode::DISK)->get($path);
        $result = (new QRCode)->readFromBlob($pngData);

        $this->assertEquals(url('/' . $slug), $result->data);
    }

    public function test_it_generates_and_stores_scannable_qr_code_for_various_slug_lengths(): void
    {
        $generator = new GenerateQrCode;
        $slugs = ['a', 'abc', 'custom-slug-123', 'very-long-short-slug-with-many-characters-456789'];

        foreach ($slugs as $slug) {
            $generator->handle($slug);
            $path = GenerateQrCode::DIRECTORY . '/' . $slug . '.png';
            $pngData = Storage::disk(GenerateQrCode::DISK)->get($path);
            $result = (new QRCode)->readFromBlob($pngData);

            $this->assertEquals(url('/' . $slug), $result->data);
        }
    }
}
