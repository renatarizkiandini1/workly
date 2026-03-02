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
            'username' => 'Renata',
            'password' => Hash::make('Ren1234'),
            'nama' => 'Renata Rizki Andini',
            'role' => 'Mentor',
            'email' => 'mentor@test.com',
            'jabatan' => 'Senior Mentor',
            'alamat' => 'Jakarta Pusat',
            'telepon' => '+62 815-6789-0123',
            'departemen' => 'Management'
        ]);

        User::create([
            'username' => 'Budi',
            'password' => Hash::make('Bud1234'),
            'nama' => 'Budi Santoso',
            'role' => 'Karyawan',
            'email' => 'budi@test.com',
            'jabatan' => 'Analis Data',
            'alamat' => 'Jakarta Selatan',
            'telepon' => '+62 812-3456-7890',
            'departemen' => 'IT'
        ]);

        User::create([
            'username' => 'siti_aminah',
            'password' => Hash::make('password'),
            'nama' => 'Siti Aminah',
            'role' => 'Karyawan',
            'email' => 'siti@test.com',
            'jabatan' => 'Akuntan',
            'alamat' => 'Bandung',
            'telepon' => '+62 811-2345-6789',
            'departemen' => 'Keuangan'
        ]);

        User::create([
            'username' => 'agus_wijaya',
            'password' => Hash::make('password'),
            'nama' => 'Agus Wijaya',
            'role' => 'Karyawan',
            'email' => 'agus@test.com',
            'jabatan' => 'Desainer UI/UX',
            'alamat' => 'Surabaya',
            'telepon' => '+62 813-4567-8901',
            'departemen' => 'Design'
        ]);
    }
}
