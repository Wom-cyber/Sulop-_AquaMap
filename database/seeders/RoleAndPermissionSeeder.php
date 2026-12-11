<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleAndPermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'manage users', 'manage roles', 'manage classifications', 'manage water rates',
            'manage billing periods', 'manage reference data', 'manage security settings',
            'view audit logs', 'manage consumers', 'manage households', 'manage readings',
            'manage billing', 'verify payments', 'import gcash', 'manage notices',
            'manage service requests', 'manage announcements', 'view reports', 'view own bills',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission);
        }

        $superAdmin = Role::findOrCreate('super_admin');
        $staff = Role::findOrCreate('staff');
        $consumer = Role::findOrCreate('consumer');

        $superAdmin->givePermissionTo(Permission::all());
        $staff->givePermissionTo([
            'manage consumers', 'manage households', 'manage readings', 'manage billing',
            'verify payments', 'import gcash', 'manage notices', 'manage service requests',
            'manage announcements', 'view reports',
        ]);
        $consumer->givePermissionTo(['view own bills']);
        //
    }
}
