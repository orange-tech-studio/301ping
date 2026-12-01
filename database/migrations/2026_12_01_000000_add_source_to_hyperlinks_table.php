<?php

use App\Enums\Source;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('hyperlinks', function (Blueprint $table) {
            $table->string('source')->after('visits')->default(Source::Web->value);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('hyperlinks', function (Blueprint $table) {
            $table->dropColumn('source');
        });
    }
};
