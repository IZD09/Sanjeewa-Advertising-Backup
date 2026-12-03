<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasTable('services_types')) {
            Schema::create('services_types', function (Blueprint $table): void {
                $table->tinyIncrements('id');
                $table->string('services_type', 45)->unique('services_type_UNIQUE');
            });
        }

        // Ensure core service types exist before linking service_history.services_types_id
        $defaultTypes = [
            1 => 'Full Service',
            2 => 'Oil & Filter Change',
            3 => 'Brake & Tire Service',
            4 => 'Engine & Mechanical Repair',
            5 => 'Electrical & Battery Check',
            6 => 'Preventive Inspection',
        ];

        foreach ($defaultTypes as $id => $typeName) {
            $exists = DB::table('services_types')->where('services_type', $typeName)->exists();
            if (! $exists) {
                DB::table('services_types')->insert([
                    'id' => $id,
                    'services_type' => $typeName,
                ]);
            }
        }

        $defaultTypeId = (int) (DB::table('services_types')->where('services_type', 'Full Service')->value('id') ?? 1);

        if (Schema::hasTable('service_history') && ! Schema::hasColumn('service_history', 'services_types_id')) {
            Schema::table('service_history', function (Blueprint $table) use ($defaultTypeId): void {
                $table->unsignedTinyInteger('services_types_id')
                    ->default($defaultTypeId)
                    ->after('next_service');
                $table->index('services_types_id', 'fk_service_history_services_types1_idx');
            });

            Schema::table('service_history', function (Blueprint $table): void {
                $table->foreign('services_types_id', 'fk_service_history_services_types1')
                    ->references('id')
                    ->on('services_types')
                    ->onDelete('no action')
                    ->onUpdate('no action');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('service_history') && Schema::hasColumn('service_history', 'services_types_id')) {
            Schema::table('service_history', function (Blueprint $table): void {
                $table->dropForeign('fk_service_history_services_types1');
                $table->dropIndex('fk_service_history_services_types1_idx');
                $table->dropColumn('services_types_id');
            });
        }

        Schema::dropIfExists('services_types');
    }
};
