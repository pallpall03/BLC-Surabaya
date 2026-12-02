<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;

#[Fillable(['name', 'nik', 'email', 'password', 'role_id'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements JWTSubject
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'locked_at' => 'datetime',
            'last_login_at' => 'datetime',
            'unlocked_at' => 'datetime',
            'is_aktif' => 'boolean',
            'failed_login_attempts' => 'integer',
        ];
    }

    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    /**
     * Klaim role hanya informasi untuk klien; otorisasi tetap dibaca dari database
     * sehingga perubahan role langsung berlaku tanpa menunggu token kedaluwarsa.
     */
    public function getJWTCustomClaims(): array
    {
        $slug = $this->role?->slug;

        return $slug === null ? [] : ['role' => $slug];
    }

    /** Akun terkunci setelah terlalu banyak salah password; hanya admin yang bisa membuka. */
    public function terkunci(): bool
    {
        return $this->locked_at !== null;
    }

    /**
     * Penguncian akun karena salah password hanya berlaku untuk peserta.
     * Role lain (admin, koordinator, instruktur, operator, dst.) tidak pernah dikunci.
     */
    public function dapatTerkunci(): bool
    {
        return $this->hasRole(Role::PESERTA);
    }

    /** Akun nonaktif tidak boleh login dan token lamanya langsung ditolak. */
    public function isAktif(): bool
    {
        return $this->is_aktif !== false;
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    /**
     * Relasi ke TimBlc (jika user adalah instruktur/koordinator BLC).
     */
    public function timBlc(): HasOne
    {
        return $this->hasOne(\App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel::class, 'user_id');
    }

    /**
     * Cek apakah pengguna memiliki salah satu dari role yang diberikan (berdasarkan slug).
     */
    public function hasRole(string ...$slugs): bool
    {
        $slug = $this->role?->slug;

        return $slug !== null && in_array($slug, $slugs, true);
    }
}
