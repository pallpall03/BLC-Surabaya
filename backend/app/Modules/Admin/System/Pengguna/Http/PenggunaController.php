<?php

namespace App\Modules\Admin\System\Pengguna\Http;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Modules\Admin\Data\TimBlc\Contracts\TimBlcRepository;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use App\Modules\Admin\System\Pengguna\Contracts\PenggunaRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

final class PenggunaController extends Controller
{
    public function __construct(
        private readonly PenggunaRepository $repository,
        private readonly TimBlcRepository $timBlcRepository
    ) {}

    public function index(Request $request): JsonResponse
    {
        $roleSlug = $request->query('role');
        
        if ($roleSlug) {
            $frontendToBackendRole = [
                'administrator' => 'superadmin',
                'operator' => 'operator',
                'instruktur' => 'instruktur',
                'koordinator' => 'koordinator',
                'peserta' => 'peserta',
                'superadmin' => 'superadmin',
                'ketua_tim' => 'ketua_tim',
                'koordinator_wilayah' => 'koordinator_wilayah',
            ];
            $backendRole = $frontendToBackendRole[$roleSlug] ?? null;
            
            if ($backendRole) {
                $users = $this->repository->getByRole($backendRole);
                
                // Merge TimBlc instructors when role is instruktur (1 baris per orang, tanpa duplikat)
                if ($backendRole === 'instruktur') {
                    $timBlcInstruktur = $this->timBlcRepository->getInstrukturWithUserStatus();
                    $linkedUserIds = [];
                    $transformedTimBlc = [];

                    foreach ($timBlcInstruktur as $item) {
                        $timBlc = $item['tim_blc'];
                        $user = $item['user'] ?? null;
                        $canLogin = $item['can_login'] ?? false;

                        // Jika user sudah pindah role dari instruktur, jangan tampilkan di tab instruktur
                        if ($user && ($user['role_slug'] ?? null) !== 'instruktur') {
                            continue;
                        }

                        if ($user && isset($user['id'])) {
                            $linkedUserIds[] = (int) $user['id'];
                        }

                        $id = $user['id'] ?? ($timBlc->id + 100000);

                        $transformedTimBlc[] = [
                            'id' => $id,
                            'namaLengkap' => $timBlc->namaLengkap,
                            'email' => $timBlc->email,
                            'username' => $user['username'] ?? $timBlc->username,
                            'isAktif' => $timBlc->isDelete === false && $canLogin,
                            'levelSlug' => 'instruktur',
                            'tim_blc_id' => $timBlc->id,
                            'nama_lengkap' => $timBlc->namaLengkap,
                            'email_tim_blc' => $timBlc->email,
                            'gender' => $timBlc->gender,
                            'avatar' => $timBlc->avatar,
                            'phone' => $timBlc->phone,
                            'lokasi_blc_id' => $timBlc->lokasiBlcId,
                            'nama_lokasi' => $timBlc->namaLokasi,
                            'can_login' => $canLogin,
                        ];
                    }

                    // Sisakan user instruktur yang belum terlink ke TimBLC
                    $usersTanpaTimBlc = array_values(array_filter(
                        $users,
                        fn ($u) => !in_array((int) $u->id, $linkedUserIds, true)
                    ));

                    $users = array_merge($transformedTimBlc, $usersTanpaTimBlc);
                }
                
                return response()->json(['data' => $users]);
            }
        }
        
        $users = $this->repository->getAktif();
        return response()->json(['data' => $users]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateRequest($request);

        // Handle creating user for existing TimBlc (instruktur without login)
        if ($request->filled('tim_blc_id')) {
            $timBlc = $this->timBlcRepository->find((int) $request->input('tim_blc_id'));
            if (!$timBlc) {
                return response()->json(['message' => 'Tim BLC tidak ditemukan'], 404);
            }

            // Check if TimBlc already has a user
            if ($timBlc->userId) {
                return response()->json(['message' => 'Tim BLC sudah memiliki akun login'], 422);
            }

            // Pakai email dari form; fallback ke email Tim BLC. Simpan dulu ke Tim BLC
            // supaya PenggunaRepository::create() menemukan baris yang sama (tidak membuat duplikat).
            $email = $request->input('email') ?: $timBlc->email;
            if (!$email) {
                return response()->json(['message' => 'Email wajib diisi untuk membuat akun login'], 422);
            }
            if (\App\Models\User::where('email', $email)->exists()) {
                return response()->json(['message' => 'Email sudah dipakai akun lain'], 422);
            }
            $timBlcModel = TimBlcModel::find($timBlc->id);
            $timBlcModel->update(['email' => $email]);

            // Create user via PenggunaRepository
            $userData = [
                'email' => $email,
                'password' => $request->input('password'),
                'nama_lengkap' => $timBlc->namaLengkap,
                'username' => $timBlc->username ?? strtok($email, '@'),
                'role_id' => Role::where('slug', 'instruktur')->first()?->id,
                'tipe' => 'instruktur',
                'is_aktif' => true,
            ];
            $user = $this->repository->create($userData);

            // Pastikan tertaut (create() biasanya sudah menautkan)
            $timBlcModel->refresh();
            if ($timBlcModel->user_id !== $user->id) {
                $timBlcModel->user_id = $user->id;
                $timBlcModel->save();
            }

            // Return merged data (User + TimBlc)
            $merged = [
                'id' => $user->id,
                'namaLengkap' => $timBlc->namaLengkap,
                'email' => $email,
                'username' => $user->username ?? $timBlc->username,
                'isAktif' => true,
                'levelSlug' => 'instruktur',
                'tim_blc_id' => $timBlc->id,
                'nama_lengkap' => $timBlc->namaLengkap,
                'email_tim_blc' => $email,
                'gender' => $timBlc->gender,
                'avatar' => $timBlc->avatar,
                'phone' => $timBlc->phone,
                'lokasi_blc_id' => $timBlc->lokasiBlcId,
                'nama_lokasi' => $timBlc->namaLokasi,
                'can_login' => true,
            ];

            return response()->json(['data' => $merged], 201);
        }

        $user = $this->repository->create($validated);

        // Jika role instruktur, return data merged (User + TimBlc) agar frontend tidak perlu reload
        $backendRole = $user->levelSlug ?? '';
        if ($backendRole === 'instruktur') {
            $timBlcData = $this->timBlcRepository->getInstrukturWithUserStatus();
            $merged = collect($timBlcData)->firstWhere('user.email', $user->email);
            if ($merged) {
                return response()->json(['data' => $merged], 201);
            }
        }

        return response()->json(['data' => $user], 201);
    }

    public function show(int $id): JsonResponse
    {
        $user = $this->repository->find($id);
        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }
        return response()->json(['data' => $user]);
    }

    public function update(Request $request, int $id): JsonResponse
        {
            $user = $this->repository->find($id);
            if (!$user) {
                return response()->json(['message' => 'User not found'], 404);
            }

            $isPasswordOnly = $request->has('password') && !$request->has('nama_lengkap') && !$request->has('email') && !$request->has('role');

            $validated = $this->validateRequest($request, $id, $isPasswordOnly);

            $user = $this->repository->update($id, $validated);

            // Jika role instruktur, return data merged (User + TimBlc) agar frontend tidak perlu reload
            $backendRole = $user->levelSlug ?? '';
            if ($backendRole === 'instruktur') {
                $timBlcData = $this->timBlcRepository->getInstrukturWithUserStatus();
                $merged = collect($timBlcData)->firstWhere('user.id', $id);
                if ($merged) {
                    return response()->json(['data' => $merged]);
                }
            }

            return response()->json(['data' => $user]);
        }

    public function destroy(int $id): JsonResponse
    {
        $this->repository->delete($id);
        return response()->json(['message' => 'Deleted']);
    }

    /**
     * Validasi request dengan support untuk 'role' dari frontend
     */
    private function validateRequest(Request $request, ?int $ignoreId = null, bool $isPasswordOnly = false): array
    {
        if ($request->has('email')) {
            $request->merge(['email' => strtolower(trim((string) $request->input('email')))]);
        }

        $hasRole = $request->filled('role');
        $hasTimBlcId = $request->filled('tim_blc_id');

        // Map frontend role ke backend role slug
        $frontendToBackendRole = [
            'administrator' => 'superadmin',
            'operator' => 'operator',
            'instruktur' => 'instruktur',
            'koordinator' => 'koordinator',
            'peserta' => 'peserta',
            'superadmin' => 'superadmin',
            'ketua_tim' => 'ketua_tim',
            'koordinator_wilayah' => 'koordinator_wilayah',
        ];

        $backendRole = $hasRole && isset($frontendToBackendRole[$request->input('role')])
            ? $frontendToBackendRole[$request->input('role')]
            : null;

        if ($isPasswordOnly) {
            $rules = [
                'password' => 'required|string|min:6|confirmed',
            ];
        } else {
            $rules = [
                'role_id' => $hasTimBlcId
                    ? 'nullable'
                    : ($hasRole && $backendRole
                        ? 'nullable'
                        : ($ignoreId ? 'sometimes|exists:roles,id' : 'required|exists:roles,id')),
                'tim_blc_id' => 'sometimes|integer|exists:tim_blc,id',
                'role' => 'sometimes|string|in:administrator,operator,instruktur,koordinator,peserta,superadmin,ketua_tim,koordinator_wilayah',
                'nama_lengkap' => $hasTimBlcId ? 'nullable|string|max:255' : 'required|string|max:255',
                'email' => $hasTimBlcId ? ['nullable', 'email', 'max:255', Rule::unique('users', 'email')->ignore($ignoreId)] : ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($ignoreId)],
                'nik' => ['nullable', 'digits:16', Rule::unique('users', 'nik')->ignore($ignoreId)],
                'username' => ['sometimes', 'string', 'max:255', Rule::unique('users', 'username')->ignore($ignoreId)],
                'password' => $ignoreId ? 'nullable|string|min:6|confirmed' : 'required|string|min:6|confirmed',
                'telepon' => 'nullable|string|max:20',
                'alamat' => 'nullable|string',
                'foto_profil' => 'nullable|string|max:255',
                'is_aktif' => 'boolean',
            ];
        }

        $validated = $request->validate($rules);

        // Map frontend role ke role_id jika role dikirim
        if ($hasRole && $backendRole) {
            $role = Role::where('slug', $backendRole)->first();
            if ($role) {
                $validated['role_id'] = $role->id;
            }
            unset($validated['role']);
        }

        return $validated;
    }
}