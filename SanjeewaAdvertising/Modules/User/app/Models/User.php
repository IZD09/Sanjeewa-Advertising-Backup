<?php

namespace Modules\User\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Modules\Core\Models\UserActivity;
use Modules\PrintJob\Models\PrintJob;

class User extends Authenticatable
{
    use Notifiable;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'users';

    /**
     * The primary key associated with the table.
     *
     * @var string
     */
    protected $primaryKey = 'id';

    /**
     * Indicates if the model should be timestamped.
     *
     * @var bool
     */
    public $timestamps = false;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'first_name',
        'last_name',
        'mobile',
        'register_at',
        'username',
        'password',
        'is_login',
        'user_statuses_id',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'register_at' => 'datetime',
            'password' => 'hashed',
            'is_login' => 'boolean',
            'user_statuses_id' => 'integer',
        ];
    }

    /**
     * Always store usernames trimmed and lowercased.
     */
    protected function username(): Attribute
    {
        return Attribute::make(
            set: fn (?string $value): ?string => $value !== null ? strtolower(trim($value)) : null,
        );
    }

    /**
     * Disable remember_token column lookup as users table does not have remember_token.
     */
    public function getRememberTokenName(): string
    {
        return '';
    }

    /**
     * Get the status of the user.
     */
    public function status(): BelongsTo
    {
        return $this->belongsTo(UserStatus::class, 'user_statuses_id', 'id');
    }

    /**
     * Get the login history records for the user.
     */
    public function logins(): HasMany
    {
        return $this->hasMany(UserLogin::class, 'user_id', 'id');
    }

    /**
     * Get the activities logged for this user.
     */
    public function activities(): HasMany
    {
        return $this->hasMany(UserActivity::class, 'users_id', 'id');
    }

    /**
     * Get the print jobs created by the user.
     */
    public function printJobs(): HasMany
    {
        return $this->hasMany(PrintJob::class, 'users_id', 'id');
    }

    /**
     * Get the system modules assigned to the user.
     */
    public function systemModules(): BelongsToMany
    {
        return $this->belongsToMany(SystemModule::class, 'system_modules_has_users', 'users_id', 'system_modules_id')
            ->using(SystemModuleUser::class)
            ->withPivot(['view', 'create', 'edit', 'delete', 'export']);
    }

    /**
     * Get the permission assignments for the user.
     */
    public function userPermissions(): HasMany
    {
        return $this->hasMany(SystemModuleUser::class, 'users_id', 'id');
    }

    /**
     * Normalize module name to match system_modules database record.
     */
    public function normalizeModuleName(string $module): string
    {
        $normalized = str_replace(['_', '-'], ' ', strtolower(trim($module)));

        $map = [
            'dashboard' => 'Dashboard',
            'print jobs' => 'Print Jobs',
            'design management' => 'Design Management',
            'design mgmt' => 'Design Management',
            'place order' => 'Place Order',
            'customers' => 'Customers',
            'quotations & invoices' => 'Quotations & Invoices',
            'quotations invoices' => 'Quotations & Invoices',
            'inventory' => 'Inventory',
            'grn & purchase orders' => 'GRN & Purchase Orders',
            'grn purchase orders' => 'GRN & Purchase Orders',
            'grn' => 'GRN & Purchase Orders',
            'purchase orders' => 'GRN & Purchase Orders',
            'payments & financials' => 'Payments & Financials',
            'payments financials' => 'Payments & Financials',
            'payments' => 'Payments & Financials',
            'reports' => 'Reports',
            'user control' => 'User Control',
            'settings' => 'Settings',
        ];

        return $map[$normalized] ?? $module;
    }

    /**
     * Check if the user is authorized to access a system module (or perform a specific action).
     */
    public function canAccessModule(string|int $module, ?string $action = null): bool
    {
        // Inactive or suspended users cannot access any module
        if ((int) $this->user_statuses_id !== 1) {
            return false;
        }

        // Default admin has full superuser access
        if ($this->username === 'admin') {
            return true;
        }

        $query = SystemModuleUser::query()->where('users_id', $this->id);

        if (is_int($module)) {
            $query->where('system_modules_id', $module);
        } else {
            $normalizedName = $this->normalizeModuleName($module);
            $query->whereHas('systemModule', function ($q) use ($normalizedName, $module) {
                $q->where('system_module', $normalizedName)
                    ->orWhere('system_module', $module);
            });
        }

        /** @var SystemModuleUser|null $assignment */
        $assignment = $query->first();

        if (! $assignment) {
            return false;
        }

        if ($action !== null && in_array($action, ['view', 'create', 'edit', 'delete', 'export'], true)) {
            return (bool) $assignment->{$action};
        }

        return (bool) $assignment->view
            || (bool) $assignment->create
            || (bool) $assignment->edit
            || (bool) $assignment->delete
            || (bool) $assignment->export;
    }

    /**
     * Check if the user has at least one assigned module permission.
     */
    public function hasAnyModulePermission(): bool
    {
        if ($this->username === 'admin') {
            return true;
        }

        return $this->userPermissions()
            ->where(function ($q) {
                $q->where('view', 1)
                    ->orWhere('create', 1)
                    ->orWhere('edit', 1)
                    ->orWhere('delete', 1)
                    ->orWhere('export', 1);
            })
            ->exists();
    }

    /**
     * Get the count of active assigned modules.
     */
    public function getAssignedModulesCount(): int
    {
        if ($this->username === 'admin') {
            return 12;
        }

        return $this->userPermissions()
            ->where(function ($q) {
                $q->where('view', 1)
                    ->orWhere('create', 1)
                    ->orWhere('edit', 1)
                    ->orWhere('delete', 1)
                    ->orWhere('export', 1);
            })
            ->count();
    }

    /**
     * Determine the user's default landing URL based on their assigned module permissions.
     */
    public function getDefaultLandingRoute(): string
    {
        $priorityModules = [
            'Dashboard' => 'ui.dashboard',
            'Place Order' => 'ui.place-order',
            'Customers' => 'ui.customers',
            'Print Jobs' => 'ui.print-jobs',
            'Inventory' => 'ui.inventory',
            'GRN & Purchase Orders' => 'ui.grn',
            'Payments & Financials' => 'ui.payments',
            'Reports' => 'ui.reports',
            'Settings' => 'ui.settings',
            'User Control' => 'admin.user-control',
        ];

        foreach ($priorityModules as $module => $routeName) {
            if ($this->canAccessModule($module)) {
                return route($routeName);
            }
        }

        return route('ui.user-profile');
    }
}
