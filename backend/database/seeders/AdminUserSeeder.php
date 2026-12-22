<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@embajadavenezuela-us.org'],
            [
                'name' => 'Administrador Consular Washington D.C.',
                'password' => Hash::make('AdminEmbajada2026!'),
                'role' => 'super_admin',
                'is_active' => true,
            ]
        );
    }
}
