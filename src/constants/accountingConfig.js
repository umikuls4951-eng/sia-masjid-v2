export const PALETTE = {
  navy: '#122238',
  slate: '#375273',
  dusty: '#7B93B2',
  ivory: '#F8F5F0',
  champagne: '#EAE0D2',
  blush: '#DFC7C1',
  gold: '#B68F4C',
  emerald: '#2A9D8F',
}

export const CHART_COLORS = [
  PALETTE.navy,
  PALETTE.emerald,
  PALETTE.gold,
  PALETTE.slate,
  PALETTE.dusty,
  PALETTE.blush,
]

export const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

export const MOSQUE_ACCOUNTS = [
  { bank: 'Bank Syariah Indonesia (BSI)', number: '7123-4567-89', label: 'Rekening Zakat & Kurban' },
  { bank: 'Bank Muamalat', number: '301-0098-765', label: 'Rekening Infak & Operasional' },
  { bank: 'Bank Syariah Indonesia (BSI)', number: '7987-6543-21', label: 'Rekening Wakaf Tunai' },
]

export const TRANSACTION_STATUSES = [
  { value: 'MENUNGGU_APPROVAL', label: 'Menunggu Di-approve', color: 'bg-[#DFC7C1] text-[#122238]' },
  { value: 'DISETUJUI', label: 'Sudah Di-approve', color: 'bg-[#7B93B2] text-white' },
  { value: 'LAGI_DIPESAN', label: 'Lagi Dipesan / Hewan Dibeli', color: 'bg-[#B68F4C] text-white' },
  { value: 'LAGI_DI_JALAN', label: 'Lagi Di Jalan', color: 'bg-[#375273] text-white' },
  { value: 'SEDANG_BERLANGSUNG', label: 'Sedang Berlangsung', color: 'bg-[#375273] text-white' },
  { value: 'SELESAI', label: 'Sudah Selesai', color: 'bg-[#2A9D8F] text-white' },
]

export const ACCOUNT_NAMES = {
  // 1000 - ASET
  1110: 'Kas Tunai Bendahara',
  1120: 'Bank Syariah - Rekening Zakat',
  1130: 'Bank Syariah - Rekening Infak & Operasional',
  1140: 'Bank Syariah - Rekening Wakaf',
  1150: 'Bank Syariah - Rekening Amanah Kurban',
  1210: 'Uang Muka / Panjar Pembelian',

  // 2000 - LIABILITAS
  2110: 'Utang Usaha / Vendor',
  2130: 'Liabilitas Wakaf Temporer (PSAK 112)',
  2140: 'Titipan Dana Kurban Jamaah (Mudhahi)',

  // 3000 - ASET NETO & DANA
  3110: 'Aset Neto Tanpa Pembatasan (ISAK 35)',
  3210: 'Aset Neto Dengan Pembatasan (ISAK 35)',
  3310: 'Saldo Dana Wakaf Permanen (PSAK 112)',

  // 4000 - PENERIMAAN
  4110: 'Penerimaan Zakat Fitrah / Zakat Wajib',
  4120: 'Penerimaan Zakat Mal',
  4210: 'Penerimaan Infak & Sedekah Bebas',
  4220: 'Penerimaan Infak Terikat Program',
  4230: 'Penerimaan Sedekah Harian',
  4240: 'Penerimaan Hibah & Donasi Umum',
  4250: 'Penerimaan Kotak Amal Hari Jumat',
  4260: 'Penerimaan Kotak Amal Idul Fitri / Idul Adha / PHBI',
  4270: 'Penerimaan Kotak Infak Teras & Tromol Masjid',
  4280: 'Penerimaan Dana Kurban (Kambing & Patungan Sapi)',
  4310: 'Penerimaan Wakaf Permanen',

  // 5000 - BEBAN & PENYALURAN
  5110: 'Beban Operasional & Pemeliharaan Masjid',
  5120: 'Beban Kafalah Imam, Marbot & Pengurus',
  5130: 'Penyaluran Dana Zakat (8 Asnaf)',
  5140: 'Penyaluran Infak, Sedekah & Santunan',
  5150: 'Pembelian Hewan & Operasional Penyembelihan Kurban',
}

export const CATEGORY_INFO = {
  'Zakat Fitrah / Wajib': {
    debitAccount: '1120',
    creditAccount: '4110',
    fund: 'zakat',
    kind: 'income',
    guidance: 'PSAK 109: Masuk ke Rekening Zakat (1120) dan Penerimaan Zakat Fitrah/Wajib (4110).',
  },
  'Zakat Mal': {
    debitAccount: '1120',
    creditAccount: '4120',
    fund: 'zakat',
    kind: 'income',
    guidance: 'PSAK 109: Zakat harta/profesi dicatat terpisah pada akun 4120 untuk disalurkan ke 8 asnaf.',
  },
  'Kurban Kambing (Individu)': {
    debitAccount: '1150',
    creditAccount: '4280',
    fund: 'qurban',
    kind: 'income',
    guidance: 'Amanah Kurban: 1 ekor kambing/domba atas nama 1 orang mudhahi (atau beserta keluarganya).',
  },
  'Kurban Sapi Patungan (1/7 Bagian)': {
    debitAccount: '1150',
    creditAccount: '4280',
    fund: 'qurban',
    kind: 'income',
    guidance: 'Amanah Kurban: 1 bagian patungan (1/7 ekor sapi) untuk 1 orang peserta kolektif.',
  },
  'Kurban Sapi Utuh (Rombongan 7 Orang)': {
    debitAccount: '1150',
    creditAccount: '4280',
    fund: 'qurban',
    kind: 'income',
    guidance: 'Amanah Kurban: 1 ekor sapi utuh yang didaftarkan sekaligus oleh kelompok/rombongan (maks. 7 nama).',
  },
  'Infak Bebas': {
    debitAccount: '1130',
    creditAccount: '4210',
    fund: 'unrestricted',
    kind: 'income',
    guidance: 'PSAK 109 / ISAK 35: Infak umum tanpa syarat khusus dicatat ke akun 4210.',
  },
  'Infak Terikat': {
    debitAccount: '1130',
    creditAccount: '4220',
    fund: 'restricted',
    kind: 'income',
    guidance: 'ISAK 35: Infak khusus program (misal renovasi/yatim) dicatat pada 4220 (Dengan Pembatasan).',
  },
  Sedekah: {
    debitAccount: '1130',
    creditAccount: '4230',
    fund: 'unrestricted',
    kind: 'income',
    guidance: 'PSAK 109: Sedekah umum dari jamaah dicatat pada akun 4230.',
  },
  'Hibah / Donasi': {
    debitAccount: '1130',
    creditAccount: '4240',
    fund: 'unrestricted',
    kind: 'income',
    guidance: 'ISAK 35: Pemberian hibah/donasi tidak mengikat dicatat pada akun 4240.',
  },
  'Kotak Amal Jumat': {
    debitAccount: '1110',
    creditAccount: '4250',
    fund: 'unrestricted',
    kind: 'income',
    guidance: 'Hasil penghitungan kotak amal rutin hari Jumat masuk ke Kas Tunai (1110) & Akun 4250.',
  },
  'Kotak Amal Idul Fitri / Adha / PHBI': {
    debitAccount: '1110',
    creditAccount: '4260',
    fund: 'unrestricted',
    kind: 'income',
    guidance: 'Hasil kotak amal hari raya & event Islam dicatat terpisah pada 4260 untuk evaluasi momen.',
  },
  'Kotak Infak Harian / Tromol': {
    debitAccount: '1110',
    creditAccount: '4270',
    fund: 'unrestricted',
    kind: 'income',
    guidance: 'Kotak infak teras/parkir/area wudu dicatat ke Kas Tunai (1110) & Akun 4270.',
  },
  'Wakaf Permanen': {
    debitAccount: '1140',
    creditAccount: '4310',
    fund: 'waqfPermanent',
    kind: 'income',
    guidance: 'PSAK 112: Wakaf selamanya masuk Rekening Wakaf (1140) & Akun 4310. Pokok tidak boleh berkurang.',
  },
  'Wakaf Temporer': {
    debitAccount: '1140',
    creditAccount: '2130',
    fund: 'waqfTemporary',
    kind: 'income',
    guidance: 'PSAK 112: Wajib dicatat sebagai Liabilitas Wakaf Temporer (2130) karena wajib dikembalikan saat jatuh tempo.',
  },
  'Pembelian Hewan & Operasional Kurban': {
    debitAccount: '5150',
    creditAccount: '1150',
    fund: 'qurban',
    kind: 'expense',
    guidance: 'Pengeluaran pembelian sapi/kambing kurban ke peternak & biaya penyembelihan/distribusi daging.',
  },
  'Pembelian Operasional': {
    debitAccount: '5110',
    creditAccount: '1130',
    fund: 'unrestricted',
    kind: 'expense',
    guidance: 'ISAK 35: Pembelian perlengkapan, listrik, air, atau perbaikan dibebankan ke akun 5110.',
  },
  'Kafalah Marbot & Pengurus': {
    debitAccount: '5120',
    creditAccount: '1130',
    fund: 'unrestricted',
    kind: 'expense',
    guidance: 'Honor imam, marbot, dan pengajar dibebankan ke akun 5120.',
  },
  'Penyaluran ZIS': {
    debitAccount: '5130',
    creditAccount: '1120',
    fund: 'zakat',
    kind: 'expense',
    guidance: 'PSAK 109: Penyaluran kepada mustahik mengurangi Rekening Zakat (1120) dan dicatat di 5130.',
  },
  Santunan: {
    debitAccount: '5140',
    creditAccount: '1130',
    fund: 'unrestricted',
    kind: 'expense',
    guidance: 'Santunan sosial & bantuan jamaah dicatat pada akun 5140.',
  },
}

export const PARTY_SEED = [
  { id: 'p1', name: 'Keluarga Hidayat', type: 'Donatur / Muzakki', contact: '081234567890' },
  { id: 'p2', name: 'Hamba Allah', type: 'Donatur / Muzakki', contact: '-' },
  { id: 'p3', name: 'Bapak Ahmad Fauzi', type: 'Wakif', contact: '081298765432' },
  { id: 'p4', name: 'Toko Berkah Jaya', type: 'Vendor / Toko', contact: '085611223344' },
  { id: 'p5', name: 'Ibu Siti Aminah', type: 'Mustahik', contact: '087755667788' },
  { id: 'p6', name: 'Marbot Masjid', type: 'Pengurus', contact: '081344556677' },
  { id: 'p7', name: 'CV Sinar Bersih', type: 'Vendor / Toko', contact: 'billing@sinarbersih.co.id' },
  { id: 'p8', name: 'Jamaah Jumat', type: 'Donatur / Muzakki', contact: '-' },
  { id: 'p9', name: 'Bapak Hasan Basri', type: 'Mustahik', contact: '081999888777' },
  { id: 'p10', name: 'Peternakan Berkah Qurban', type: 'Vendor / Toko', contact: '081222333444' },
]
