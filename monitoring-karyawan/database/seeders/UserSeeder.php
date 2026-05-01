<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Mentor
        User::create([
            'username' => 'Renata',
            'password' => Hash::make('Renata21'),
            'nama' => 'Renata Rizki Andini',
            'role' => 'Mentor',
            'email' => 'renata@workly.com',
            'jabatan' => 'Senior Software Manager',
            'alamat' => 'Jl. Soekarni Hatta No. 45, Malang',
            'telepon' => '+62 812-3456-7890',
            'departemen' => 'Software'
        ]);

        // Karyawan
        User::create([
            'username' => 'Halim',
            'password' => Hash::make('Workly@1'),
            'nama' => 'Halim Alfajar',
            'role' => 'Karyawan',
            'email' => 'halimfajar@workly.com',
            'jabatan' => 'Software Developer',
            'alamat' => 'Jl. Gatot Subroto No. 12, Malang',
            'telepon' => '+62 813-4567-8901',
            'departemen' => 'IT'
        ]);
    }
}
