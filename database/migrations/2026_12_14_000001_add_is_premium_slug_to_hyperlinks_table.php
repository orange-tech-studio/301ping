<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('hyperlinks', function (Blueprint $table) {
            $table->boolean('is_premium_slug')->default(false)->after('is_destination_edited');
        });
    }

    public function down(): void
    {
        Schema::table('hyperlinks', function (Blueprint $table) {
            $table->dropColumn('is_premium_slug');
        });
    }
};
