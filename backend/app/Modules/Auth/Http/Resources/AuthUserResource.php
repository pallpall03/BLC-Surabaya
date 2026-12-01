<?php

namespace App\Modules\Auth\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
final class AuthUserResource extends JsonResource
{
    public static $wrap = null;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $timBlc = $this->whenLoaded('timBlc');
        $hasTimBlc = $timBlc instanceof \App\Models\TimBlc;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'nik' => $this->nik,
            'email' => $this->email,
            'role' => $this->role ? [
                'slug' => $this->role->slug,
                'name' => $this->role->name,
            ] : null,
            'lokasiBlcId' => $hasTimBlc ? $timBlc->lokasiBlcId : null,
            'namaLokasi' => $hasTimBlc ? ($timBlc->lokasi?->nama_blc ?? $timBlc->lokasi?->nama_lokasi ?? $timBlc->lokasi?->nama) : null,
            'canLogin' => $hasTimBlc ? $timBlc->canLogin : true,
        ];
    }
}
