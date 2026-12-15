# SELISIH — Cari Perbedaannya

[![Bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kertsada-cyber-crime/selisih-spot-difference-r4/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kertsada-cyber-crime/selisih-spot-difference-r4/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Game **spot-the-difference** prosedural untuk bounty
[`best-spot-the-difference-game-20261215-0400`](https://make.fun/c/best-spot-the-difference-game-20261215-0400) ($100).
Dua gambar berdampingan, cari perbedaannya, klik di A atau B — lingkaran emas
muncul di keduanya.

## Angka

- **15 dunia** berbeda × **7 adegan** = **105 adegan unik**
- **1.041 perbedaan** • **12 jenis perbedaan** (hilang, tambah, warna, ukuran,
  pindah, rotasi, cermin, bentuk, jumlah, pola, bayangan, ekspresi)
- **8 mode**: Normal, Lentera, Kilat, Cermin, Hati, Malam, Timed Rush, Zoom
- **105 kartu pos** visual (satu per adegan, terbuka saat adegan selesai)
- Maskot **Si Lensa**, burung hantu detektif berkaca pembesar
- Skor +250 per temuan × streak (maks ×3), bintang 1–3, 3 hint per adegan

## Cara main

- Klik perbedaan di panel A atau B. Salah klik: streak reset (mode Hati: −1 nyawa).
- `H` = hint, `Esc` = menu utama.
- Mode Lentera: dua lingkaran cahaya sinkron, satu per panel.
- Mode Kilat: 60 detik per adegan. Timed Rush: 60 detik total, tiap temuan +5 detik.
- Mode Zoom: kaca pembesar 2× mengikuti kursor.

## Jalankan

```sh
node serve.ts        # http://localhost:8080
node test/test.mjs   # uji data (Node stdlib saja)
node test/render.mjs # uji render + mainkan semua adegan (headless Chromium)
```

## Entri

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` menyalin `game/` + `screenshots/` ke output dan menulis
`dossier.json` dengan library make.fun yang divendor di `vendor/`.

## Entri make.fun

[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
di make.fun.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
