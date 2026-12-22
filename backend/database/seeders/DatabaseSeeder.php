<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            AdminUserSeeder::class,
            SiteSettingSeeder::class,
            LegalBasisSeeder::class,
            ProcedureSeeder::class,
            FaqSeeder::class,
            ScheduleSeeder::class,
            AnnouncementSeeder::class,
        ]);
    }
}
