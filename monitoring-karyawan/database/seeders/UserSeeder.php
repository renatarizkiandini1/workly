<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'username' => 'mentor1',
            'password' => Hash::make('12345'),
            'nama' => 'Mentor Satu',
            'role' => 'Mentor',
            'email' => 'mentor@test.com'
        ]);

        User::create([
            'username' => 'karyawan1',
            'password' => Hash::make('password'),
            'nama' => 'Karyawan Satu',
            'role' => 'Karyawan',
            'email' => 'karyawan@test.com'
        ]);
    }
}
