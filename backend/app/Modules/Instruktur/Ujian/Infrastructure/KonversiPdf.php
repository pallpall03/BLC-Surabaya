<?php

namespace App\Modules\Instruktur\Ujian\Infrastructure;

final class KonversiPdf
{
    private const LEBAR = 595.0;
    private const TINGGI = 842.0;
    private const MARGIN = 50.0;
    private const LEADING = 14.0;
    private const BARIS_PER_HALAMAN = 50;

    public function konversi(string $sumber, string $ext): ?string
    {
        $pdf = match (strtolower($ext)) {
            'txt' => $this->pdfTeks($this->barisTxt($sumber)),
            'docx' => $this->pdfTeks($this->barisDocx($sumber)),
            'xlsx' => $this->pdfTeks($this->barisXlsx($sumber)),
            'pptx' => $this->pdfTeks($this->barisPptx($sumber)),
            'jpg', 'jpeg' => $this->pdfJpeg($sumber),
            'png' => $this->pdfPng($sumber),
            default => null,
        };
        if ($pdf === null) {
            return null;
        }
        $tmp = tempnam(sys_get_temp_dir(), 'blcpdf');
        if ($tmp === false || file_put_contents($tmp, $pdf) === false) {
            return null;
        }

        return $tmp;
    }

    private function barisTxt(string $sumber): array
    {
        $baris = file($sumber, FILE_IGNORE_NEW_LINES) ?: [];

        return array_slice(array_map(fn (string $b): string => str_replace("\r", '', $b), $baris), 0, 2000);
    }

    private function barisDocx(string $sumber): array
    {
        $xml = $this->zipEntries($sumber)['word/document.xml'] ?? null;
        if ($xml === null) {
            return [];
        }
        $baris = [];
        preg_match_all('/<w:p[ >].*?<\/w:p>/s', $xml, $paragraf);
        foreach ($paragraf[0] as $p) {
            preg_match_all('/<w:t(?:\s[^>]*)?>(.*?)<\/w:t>/s', $p, $teks);
            $baris[] = $this->decode(implode('', $teks[1]));
        }

        return $baris;
    }

    private function barisXlsx(string $sumber): array
    {
        $entries = $this->zipEntries($sumber);
        $sheet = $entries['xl/worksheets/sheet1.xml'] ?? null;
        if ($sheet === null) {
            return [];
        }
        $shared = [];
        if (isset($entries['xl/sharedStrings.xml'])) {
            preg_match_all('/<si>(.*?)<\/si>/s', $entries['xl/sharedStrings.xml'], $si);
            foreach ($si[1] as $item) {
                preg_match_all('/<t(?:\s[^>]*)?>(.*?)<\/t>/s', $item, $t);
                $shared[] = $this->decode(implode('', $t[1]));
            }
        }
        $baris = [];
        preg_match_all('/<row\b.*?<\/row>/s', $sheet, $rows);
        foreach (array_slice($rows[0], 0, 500) as $row) {
            $sel = [];
            preg_match_all('/<c\b([^>]*?)(?:\/>|>(.*?)<\/c>)/s', $row, $cells, PREG_SET_ORDER);
            foreach ($cells as $cell) {
                $isi = $cell[2] ?? '';
                $tipe = preg_match('/\bt="([^"]+)"/', $cell[1], $t) ? $t[1] : '';
                if ($tipe === 'inlineStr') {
                    preg_match_all('/<t(?:\s[^>]*)?>(.*?)<\/t>/s', $isi, $t);
                    $nilai = $this->decode(implode('', $t[1]));
                } else {
                    $nilai = preg_match('/<v>(.*?)<\/v>/s', $isi, $v) ? $this->decode($v[1]) : '';
                    if ($tipe === 's') {
                        $nilai = $shared[(int) $nilai] ?? '';
                    }
                }
                if ($nilai !== '') {
                    $sel[] = $nilai;
                }
            }
            $baris[] = implode('  |  ', $sel);
        }

        return $baris;
    }

    private function barisPptx(string $sumber): array
    {
        $entries = $this->zipEntries($sumber);
        $slides = preg_grep('/^ppt\/slides\/slide\d+\.xml$/', array_keys($entries)) ?: [];
        usort($slides, function (string $a, string $b): int {
            preg_match('/slide(\d+)/', $a, $na);
            preg_match('/slide(\d+)/', $b, $nb);

            return (int) $na[1] <=> (int) $nb[1];
        });
        $baris = [];
        foreach (array_slice($slides, 0, 100) as $i => $nama) {
            $baris[] = '--- Slide '.($i + 1).' ---';
            preg_match_all('/<a:t(?:\s[^>]*)?>(.*?)<\/a:t>/s', $entries[$nama], $teks);
            foreach ($teks[1] as $t) {
                $baris[] = $this->decode($t);
            }
            $baris[] = '';
        }

        return $baris;
    }

    private function pdfTeks(array $baris): string
    {
        $rata = [];
        foreach ($baris as $barisItem) {
            $bersih = $this->latin($barisItem);
            foreach (explode("\n", wordwrap($bersih, 95, "\n", true)) as $potong) {
                $rata[] = $potong;
            }
        }
        if ($rata === []) {
            $rata[] = '(Tidak ada teks yang dapat diekstrak dari file ini.)';
        }
        $halaman = array_chunk($rata, self::BARIS_PER_HALAMAN);
        $objs = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            3 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        ];
        $kids = [];
        foreach ($halaman as $i => $potong) {
            $idPage = 4 + $i * 2;
            $idIsi = $idPage + 1;
            $kids[] = $idPage.' 0 R';
            $stream = 'BT /F1 10 Tf '.self::MARGIN.' '.(self::TINGGI - self::MARGIN).' Td '.self::LEADING.' TL';
            foreach ($potong as $barisTeks) {
                $stream .= "\n(".$this->escape($barisTeks).') Tj T*';
            }
            $stream .= "\nET";
            $objs[$idPage] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '.self::LEBAR.' '.self::TINGGI.'] /Resources << /Font << /F1 3 0 R >> >> /Contents '.$idIsi.' 0 R >>';
            $objs[$idIsi] = '<< /Length '.strlen($stream)." >>\nstream\n".$stream."\nendstream";
        }
        $objs[2] = '<< /Type /Pages /Kids ['.implode(' ', $kids).'] /Count '.count($halaman).' >>';
        ksort($objs);

        return $this->susun($objs);
    }

    private function pdfJpeg(string $sumber): ?string
    {
        $info = @getimagesize($sumber);
        if ($info === false || ($info[2] ?? null) !== IMAGETYPE_JPEG) {
            return null;
        }
        $raw = file_get_contents($sumber);
        if ($raw === false) {
            return null;
        }

        return $this->pdfGambar($info[0], $info[1], $raw, '/DCTDecode');
    }

    private function pdfPng(string $sumber): ?string
    {
        $img = @imagecreatefrompng($sumber);
        if ($img === false) {
            return null;
        }
        $w = imagesx($img);
        $h = imagesy($img);
        if ($w * $h > 16000000) {
            imagedestroy($img);

            return null;
        }
        $raw = '';
        for ($y = 0; $y < $h; $y++) {
            for ($x = 0; $x < $w; $x++) {
                $rgba = imagecolorat($img, $x, $y);
                $alpha = (($rgba >> 24) & 127) / 127;
                $raw .= chr((int) round((($rgba >> 16) & 255) * (1 - $alpha) + 255 * $alpha))
                    .chr((int) round((($rgba >> 8) & 255) * (1 - $alpha) + 255 * $alpha))
                    .chr((int) round(($rgba & 255) * (1 - $alpha) + 255 * $alpha));
            }
        }
        imagedestroy($img);

        return $this->pdfGambar($w, $h, gzcompress($raw, 6), '/FlateDecode');
    }

    private function pdfGambar(int $w, int $h, string $raw, string $filter): string
    {
        $skala = min((self::LEBAR - 2 * self::MARGIN) / $w, (self::TINGGI - 2 * self::MARGIN) / $h);
        $pw = round($w * $skala, 2);
        $ph = round($h * $skala, 2);
        $x = round((self::LEBAR - $pw) / 2, 2);
        $y = round((self::TINGGI - $ph) / 2, 2);
        $stream = 'q '.$pw.' 0 0 '.$ph.' '.$x.' '.$y.' cm /Im0 Do Q';
        $objs = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            2 => '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            3 => '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '.self::LEBAR.' '.self::TINGGI.'] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>',
            4 => '<< /Length '.strlen($stream)." >>\nstream\n".$stream."\nendstream",
            5 => '<< /Type /XObject /Subtype /Image /Width '.$w.' /Height '.$h.' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter '.$filter.' /Length '.strlen($raw)." >>\nstream\n".$raw."\nendstream",
        ];

        return $this->susun($objs);
    }

    private function susun(array $objs): string
    {
        $pdf = "%PDF-1.4\n";
        $offset = [];
        foreach ($objs as $i => $body) {
            $offset[$i] = strlen($pdf);
            $pdf .= $i." 0 obj\n".$body."\nendobj\n";
        }
        $xref = strlen($pdf);
        $n = count($objs) + 1;
        $pdf .= "xref\n0 ".$n."\n0000000000 65535 f \n";
        for ($i = 1; $i < $n; $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offset[$i]);
        }

        return $pdf."trailer\n<< /Size ".$n." /Root 1 0 R >>\nstartxref\n".$xref."\n%%EOF";
    }

    private function zipEntries(string $path): array
    {
        $data = @file_get_contents($path);
        if ($data === false) {
            return [];
        }
        $eocd = strrpos($data, "PK\x05\x06");
        if ($eocd === false) {
            return [];
        }
        $jumlah = unpack('v', substr($data, $eocd + 10, 2))[1];
        $offset = unpack('V', substr($data, $eocd + 16, 4))[1];
        $entries = [];
        for ($i = 0; $i < $jumlah; $i++) {
            if (substr($data, $offset, 4) !== "PK\x01\x02") {
                break;
            }
            $method = unpack('v', substr($data, $offset + 10, 2))[1];
            $csize = unpack('V', substr($data, $offset + 20, 4))[1];
            $nlen = unpack('v', substr($data, $offset + 28, 2))[1];
            $elen = unpack('v', substr($data, $offset + 30, 2))[1];
            $clen = unpack('v', substr($data, $offset + 32, 2))[1];
            $loff = unpack('V', substr($data, $offset + 42, 4))[1];
            $nama = substr($data, $offset + 46, $nlen);
            $lnlen = unpack('v', substr($data, $loff + 26, 2))[1];
            $lelen = unpack('v', substr($data, $loff + 28, 2))[1];
            $raw = substr($data, $loff + 30 + $lnlen + $lelen, $csize);
            $isi = $method === 8 ? @gzinflate($raw) : ($method === 0 ? $raw : false);
            if ($isi !== false) {
                $entries[$nama] = $isi;
            }
            $offset += 46 + $nlen + $elen + $clen;
        }

        return $entries;
    }

    private function decode(string $teks): string
    {
        return html_entity_decode($teks, ENT_QUOTES | ENT_XML1, 'UTF-8');
    }

    private function latin(string $teks): string
    {
        $hasil = @iconv('UTF-8', 'Windows-1252//TRANSLIT', $teks);

        return $hasil === false ? preg_replace('/[^\x20-\x7E]/', '', $teks) : $hasil;
    }

    private function escape(string $teks): string
    {
        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $teks);
    }
}