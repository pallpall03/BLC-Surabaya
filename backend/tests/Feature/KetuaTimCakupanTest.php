<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use App\Modules\Admin\Data\LokasiBlc\Infrastructure\LokasiBlcModel;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use App\Modules\Instruktur\DaftarHadir\Infrastructure\KelasModel;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class KetuaTimCakupanTest extends TestCase
{
    use RefreshDatabase;

    private const TIM = '/api/v1/tim-blc';

    private const LOKASI = '/api/v1/lokasi-blc';

    private LokasiBlcModel $blcA;

    private LokasiBlcModel $blcB;

    private User $ketua;

    private TimBlcModel $anggotaA;

    private TimBlcModel $anggotaB;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $this->blcA = LokasiBlcModel::create(['nama_blc' => 'Gunung Anyar']);
        $this->blcB = LokasiBlcModel::create(['nama_blc' => 'Bendul Merisi']);

        $this->ketua = $this->buatUser('ketua_tim', 'ketua@blc.test');
        TimBlcModel::create([
            'user_id' => $this->ketua->id, 'nama_lengkap' => 'Ketua A', 'role' => 'ketua_tim',
            'email' => 'ketua@blc.test', 'lokasi_blc_id' => $this->blcA->id,
        ]);

        $this->anggotaA = $this->buatInstruktur('Instruktur A', 'a@blc.test', $this->blcA->id);
        $this->anggotaB = $this->buatInstruktur('Instruktur B', 'b@blc.test', $this->blcB->id);

        $this->actingAs($this->ketua, 'api');
    }

    private function buatUser(string $roleSlug, string $email): User
    {
        return User::factory()->create([
            'email' => $email,
            'role_id' => Role::where('slug', $roleSlug)->value('id'),
        ]);
    }

    private function buatInstruktur(string $nama, string $email, ?int $lokasiId): TimBlcModel
    {
        return TimBlcModel::create([
            'nama_lengkap' => $nama, 'role' => 'instruktur', 'email' => $email, 'lokasi_blc_id' => $lokasiId,
        ]);
    }

    private function buatKelasAktif(TimBlcModel $instruktur): void
    {
        KelasModel::create(['nama_kelas' => 'Kelas X', 'instruktur_id' => $instruktur->id, 'status' => 1, 'is_delete' => false]);
    }

    // ---- daftar & cakupan ----

    public function test_daftar_hanya_anggota_blc_sendiri(): void
    {
        $res = $this->getJson(self::TIM.'/admin')->assertOk();

        $nama = collect($res->json('data'))->pluck('namaLengkap')->all();
        $this->assertContains('Instruktur A', $nama);
        $this->assertNotContains('Instruktur B', $nama);
    }

    public function test_cakupan_mengembalikan_blc_milik_ketua_tim(): void
    {
        $this->getJson(self::TIM.'/cakupan')
            ->assertOk()
            ->assertJsonPath('data.lokasi_blc_id', $this->blcA->id)
            ->assertJsonPath('data.nama_blc', 'Gunung Anyar');
    }

    public function test_ketua_tim_tanpa_baris_tim_blc_mendapat_403(): void
    {
        $this->actingAs($this->buatUser('ketua_tim', 'lain@blc.test'), 'api');

        $this->getJson(self::TIM.'/admin')->assertForbidden()
            ->assertJsonPath('message', 'Akun ketua tim belum terhubung ke BLC');
    }

    // ---- tambah ----

    public function test_tambah_memaksa_role_instruktur_dan_blc_sendiri(): void
    {
        $this->postJson(self::TIM, [
            'nama_lengkap' => 'Baru', 'email' => 'baru@blc.test',
            'role' => 'koordinator', 'lokasi_blc_id' => $this->blcB->id,
        ])->assertCreated();

        $baru = TimBlcModel::where('email', 'baru@blc.test')->firstOrFail();
        $this->assertSame('instruktur', $baru->role);
        $this->assertSame($this->blcA->id, $baru->lokasi_blc_id);
        $this->assertDatabaseHas('riwayat_penugasan', [
            'tim_blc_id' => $baru->id, 'dari_lokasi_id' => null, 'ke_lokasi_id' => $this->blcA->id,
        ]);
    }

    public function test_tambah_tanpa_email_ditolak_422(): void
    {
        $this->postJson(self::TIM, ['nama_lengkap' => 'Tanpa Email'])->assertStatus(422);
    }

    // ---- ubah / lepas / nonaktif ----

    public function test_patch_anggota_blc_lain_403(): void
    {
        $this->patchJson(self::TIM.'/'.$this->anggotaB->id, ['nama_lengkap' => 'X'])->assertForbidden();
    }

    public function test_patch_pindah_ke_blc_lain_ditolak(): void
    {
        $this->patchJson(self::TIM.'/'.$this->anggotaA->id, ['lokasi_blc_id' => $this->blcB->id])->assertForbidden();
    }

    public function test_role_tidak_bisa_diubah_ketua_tim(): void
    {
        $this->patchJson(self::TIM.'/'.$this->anggotaA->id, ['nama_lengkap' => 'A2', 'role' => 'koordinator'])->assertOk();

        $this->assertSame('instruktur', $this->anggotaA->fresh()->role);
    }

    public function test_lepas_anggota_tanpa_email_tidak_kena_validasi_email(): void
    {
        $tanpaEmail = $this->buatInstruktur('Tanpa Email', '', $this->blcA->id);
        $tanpaEmail->update(['email' => null]);

        $this->patchJson(self::TIM.'/'.$tanpaEmail->id, ['lokasi_blc_id' => null])->assertOk();

        $this->assertNull($tanpaEmail->fresh()->lokasi_blc_id);
        $this->assertDatabaseHas('riwayat_penugasan', [
            'tim_blc_id' => $tanpaEmail->id, 'dari_lokasi_id' => $this->blcA->id, 'ke_lokasi_id' => null,
        ]);
    }

    public function test_lepas_anggota_dengan_kelas_aktif_422(): void
    {
        $this->buatKelasAktif($this->anggotaA);

        $this->patchJson(self::TIM.'/'.$this->anggotaA->id, ['lokasi_blc_id' => null])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Anggota masih memiliki kelas aktif, alihkan kelasnya dulu');

        $this->assertSame($this->blcA->id, $this->anggotaA->fresh()->lokasi_blc_id);
    }

    public function test_nonaktifkan_anggota_dengan_kelas_aktif_422(): void
    {
        $this->buatKelasAktif($this->anggotaA);

        $this->patchJson(self::TIM.'/'.$this->anggotaA->id, ['is_delete' => true])->assertStatus(422);
        $this->assertFalse($this->anggotaA->fresh()->is_delete);
    }

    public function test_nonaktifkan_dan_aktifkan_tanpa_kelas_aktif_berhasil(): void
    {
        $this->patchJson(self::TIM.'/'.$this->anggotaA->id, ['is_delete' => true])->assertOk();
        $this->assertTrue($this->anggotaA->fresh()->is_delete);

        $this->patchJson(self::TIM.'/'.$this->anggotaA->id, ['is_delete' => false])->assertOk();
        $this->assertFalse($this->anggotaA->fresh()->is_delete);
    }

    public function test_delete_hanya_superadmin(): void
    {
        $this->deleteJson(self::TIM.'/'.$this->anggotaA->id)->assertForbidden();
        $this->deleteJson(self::LOKASI.'/'.$this->blcA->id)->assertForbidden();
    }

    // ---- lokasi ----

    public function test_ketua_tim_tidak_bisa_tambah_lokasi(): void
    {
        $this->postJson(self::LOKASI, ['nama_blc' => 'Baru'])->assertForbidden();
    }

    public function test_ubah_lokasi_milik_sendiri_hanya_field_operasional(): void
    {
        $this->patchJson(self::LOKASI.'/'.$this->blcA->id, ['alamat' => 'Jl. Baru 1', 'jumlah_slot_computer' => 30])->assertOk();

        $blc = $this->blcA->fresh();
        $this->assertSame('Jl. Baru 1', $blc->alamat);
        $this->assertSame(30, $blc->jumlah_slot_computer);
    }

    public function test_ubah_field_terlarang_pada_lokasi_ditolak(): void
    {
        $this->patchJson(self::LOKASI.'/'.$this->blcA->id, ['nama_blc' => 'Ganti'])->assertStatus(422);
        $this->patchJson(self::LOKASI.'/'.$this->blcA->id, ['aktif' => false])->assertStatus(422);

        $this->assertSame('Gunung Anyar', $this->blcA->fresh()->nama_blc);
    }

    public function test_ubah_lokasi_blc_lain_403(): void
    {
        $this->patchJson(self::LOKASI.'/'.$this->blcB->id, ['alamat' => 'X'])->assertForbidden();
    }

    // ---- superadmin tidak berubah ----

    public function test_superadmin_tetap_tanpa_batas(): void
    {
        $this->actingAs($this->buatUser('superadmin', 'sa@blc.test'), 'api');

        $nama = collect($this->getJson(self::TIM.'/admin')->assertOk()->json('data'))->pluck('namaLengkap')->all();
        $this->assertContains('Instruktur A', $nama);
        $this->assertContains('Instruktur B', $nama);

        $this->patchJson(self::LOKASI.'/'.$this->blcB->id, ['nama_blc' => 'Ganti Nama'])->assertOk();
    }
}