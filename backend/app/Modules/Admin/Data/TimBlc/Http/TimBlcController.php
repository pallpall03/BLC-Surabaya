<?php

namespace App\Modules\Admin\Data\TimBlc\Http;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Modules\Admin\Data\TimBlc\Contracts\TimBlcRepository;
use App\Modules\Admin\Data\TimBlc\Domain\TimBlc;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

final class TimBlcController extends Controller
{
    public function __construct(
        private readonly TimBlcRepository $repository
    ) {}

        public function index(Request $request): JsonResponse
    {
        // Endpoint ini publik: jangan pernah mengembalikan email/phone/username.
        // Data lengkap tersedia lewat GET /tim-blc/admin (khusus superadmin).
        return $this->aktif();
    }

    public function daftarAdmin(): JsonResponse
    {
        return response()->json(['data' => $this->repository->all()]);
    }

    public function aktif(): JsonResponse
    {
        $tim = $this->repository->getAktif();
        return response()->json(['data' => array_map(fn (TimBlc $item) => $this->publik($item), $tim)]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->normalisasiEmail($request);
        $role = $request->input('role') ?: 'instruktur';

        $validated = $request->validate([
            'nama_lengkap' => 'required|string|max:255',
            'role' => 'sometimes|string|max:100',
            'lokasi_blc_id' => 'nullable|integer',
            'avatar' => 'nullable|string',
            // Email wajib & unik hanya untuk Instruktur (identitas untuk akun login di User Manager)
            'email' => [
                Rule::requiredIf($role === 'instruktur'),
                'nullable', 'email', 'max:255',
                Rule::unique('tim_blc', 'email')->where('is_delete', false),
            ],
            'phone' => 'nullable|string|max:50',
            'gender' => 'nullable|string|in:L,P',
            'is_delete' => 'sometimes|boolean',
        ], [
            'email.required' => 'Email wajib diisi untuk Instruktur.',
            'email.unique' => 'Email sudah dipakai personil Tim BLC lain.',
        ]);

        if (!isset($validated['role']) || empty($validated['role'])) {
            $validated['role'] = 'instruktur';
        }

        if ($role === 'instruktur') {
            $this->pastikanEmailBukanAkunNonInstruktur($validated['email'] ?? null);
        }

        $tim = $this->repository->create($validated);
        return response()->json(['data' => $tim], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $tim = $this->repository->find($id);
        if (!$tim) {
            return response()->json(['message' => 'Tim BLC not found'], 404);
        }
        if (! $this->admin($request) && $tim->isDelete) {
            return response()->json(['message' => 'Tim BLC not found'], 404);
        }
        return response()->json(['data' => $this->publik($tim)]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $existing = $this->repository->find($id);
        if (!$existing) {
            return response()->json(['message' => 'Tim BLC not found'], 404);
        }

        $this->normalisasiEmail($request);

        $role = $request->has('role') ? ($request->input('role') ?: 'instruktur') : ($existing->role ?? 'instruktur');
        // Toggle aktif/nonaktif hanya mengirim is_delete: jangan dipaksa mengisi email
        $hanyaStatus = array_keys($request->all()) === ['is_delete'];
        $emailWajib = $role === 'instruktur' && !$hanyaStatus
            && ($request->has('email') || empty($existing->email));

        $rules = [
            'nama_lengkap' => 'sometimes|required|string|max:255',
            'role' => 'sometimes|string|max:100',
            'lokasi_blc_id' => 'nullable|integer',
            'avatar' => 'nullable|string',
            'email' => [
                Rule::requiredIf($emailWajib),
                'nullable', 'email', 'max:255',
                Rule::unique('tim_blc', 'email')->ignore($id)->where('is_delete', false),
            ],
            'phone' => 'nullable|string|max:50',
            'gender' => 'nullable|string|in:L,P',
            'username' => 'nullable|string|max:100',
            'is_delete' => 'sometimes|boolean',
        ];

        // Email Tim BLC disalin ke users.email (email login) bila sudah tertaut ke akun
        if ($existing->userId) {
            $rules['email'][] = Rule::unique('users', 'email')->ignore($existing->userId);
        }

        $validated = $request->validate($rules, [
            'email.required' => 'Email wajib diisi untuk Instruktur.',
            'email.unique' => 'Email sudah dipakai akun atau personil lain.',
        ]);

        if ($role === 'instruktur' && !empty($validated['email']) && !$existing->userId) {
            $this->pastikanEmailBukanAkunNonInstruktur($validated['email']);
        }

        $tim = $this->repository->update($id, $validated);
        return response()->json(['data' => $tim]);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->repository->delete($id);
        return response()->json(['message' => 'Deleted']);
    }

    /** Email disimpan huruf kecil tanpa spasi agar pencocokan dengan users.email konsisten. */
    private function normalisasiEmail(Request $request): void
    {
        if ($request->has('email')) {
            $email = strtolower(trim((string) $request->input('email')));
            $request->merge(['email' => $email === '' ? null : $email]);
        }
    }

    /** Email instruktur tidak boleh sama dengan akun yang rolenya bukan instruktur. */
    private function pastikanEmailBukanAkunNonInstruktur(?string $email): void
    {
        if (!$email) {
            return;
        }

        $user = \App\Models\User::with('role')->where('email', $email)->first();
        if ($user && ($user->role?->slug ?? null) !== 'instruktur') {
            throw ValidationException::withMessages([
                'email' => 'Email ini sudah dipakai akun dengan peran lain.',
            ]);
        }
    }

    private function admin(Request $request): bool
    {
        try {
            return $request->user('api')?->hasRole(Role::SUPERADMIN) ?? false;
        } catch (\Throwable) {
            return false;
        }
    }

    /** @return array<string, mixed> */
    private function publik(TimBlc $tim): array
    {
        return [
            'id' => $tim->id,
            'namaLengkap' => $tim->namaLengkap,
            'role' => $tim->role,
            'avatar' => $tim->avatar,
            'lokasiBlcId' => $tim->lokasiBlcId,
            'namaLokasi' => $tim->namaLokasi,
        ];
    }
}