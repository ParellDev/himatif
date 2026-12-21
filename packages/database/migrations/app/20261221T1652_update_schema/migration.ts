#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/8b8d84ce40b1ff2a9f8662a4c7a64da7b5f60f1374358c2ffb9d69f0c029a279/contract';
import endContract from '../../snapshots/8b8d84ce40b1ff2a9f8662a4c7a64da7b5f60f1374358c2ffb9d69f0c029a279/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract';
import startContract from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      ...this.renameTable({ schema: 'public', table: 'User', to: 'users' }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'AksiLog',
        members: [
          'CREATE',
          'UPDATE',
          'DELETE',
          'APPROVE',
          'REJECT',
          'UPLOAD',
          'DOWNLOAD',
          'EXPORT',
          'LOGIN',
          'LOGOUT',
        ],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'JenisGambar',
        members: ['GRAFIK', 'BANNER', 'KEGIATAN', 'LOGO', 'LAINNYA'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'JenisGrafik',
        members: ['BAR', 'LINE', 'PIE', 'DOUGHNUT', 'AREA'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'JenisKelamin',
        members: ['LAKI_LAKI', 'PEREMPUAN'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'MetodePembayaran',
        members: ['TUNAI', 'TRANSFER', 'QRIS', 'LAINNYA'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'Role',
        members: ['ADMIN', 'SEKRETARIS', 'BENDAHARA'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'SifatSurat',
        members: ['BIASA', 'PENTING', 'SEGERA', 'RAHASIA'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'StatusAkun',
        members: ['AKTIF', 'NONAKTIF'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'StatusLaporan',
        members: ['DRAFT', 'DIAJUKAN', 'DISETUJUI', 'DITOLAK'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'StatusSuratKeluar',
        members: ['DRAFT', 'MENUNGGU_TTD', 'DISETUJUI', 'TERKIRIM', 'DIARSIPKAN'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'StatusSuratMasuk',
        members: ['BARU', 'DIBACA', 'DIDISPOSISI', 'DIPROSES', 'SELESAI', 'DIARSIPKAN'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'StatusTransaksi',
        members: ['PENDING', 'DISETUJUI', 'DITOLAK'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'SumberGrafik',
        members: [
          'KEUANGAN_BULANAN',
          'SURAT_BULANAN',
          'PEMASUKAN_KATEGORI',
          'PENGELUARAN_KATEGORI',
          'KUSTOM',
        ],
      }),
      this.dropConstraint({ schema: 'public', table: 'users', constraint: 'User_email_key' }),
      this.dropTable({ schema: 'public', table: 'Post' }),
      this.dropColumn({ schema: 'public', table: 'users', column: 'name' }),
      this.createTable({
        schema: 'public',
        table: 'aktivitas_keuangan',
        columns: [
          col('aksi', '"AksiLog"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'AksiLog' } },
          }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('dataSebelum', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('dataSesudah', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('ipAddress', 'character varying(45)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 45 } },
          }),
          col('jumlah', 'numeric(15,2)', {
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('keterangan', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('laporanId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('pemasukanId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('pengeluaranId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'aktivitas_surat',
        columns: [
          col('aksi', '"AksiLog"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'AksiLog' } },
          }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('dataSebelum', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('dataSesudah', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('ipAddress', 'character varying(45)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 45 } },
          }),
          col('keterangan', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('suratKeluarId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('suratMasukId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'dashboard_snapshot',
        columns: [
          col('bulan', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jumlahSuratKeluar', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('jumlahSuratMasuk', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('saldo', 'numeric(15,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('tahun', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('totalPemasukan', 'numeric(15,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('totalPengeluaran', 'numeric(15,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'data_bendahara',
        columns: [
          col('alamat', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('angkatan', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('foto', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jabatan', 'character varying(60)', {
            notNull: true,
            default: lit('Bendahara'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('jenisKelamin', '"JenisKelamin"', {
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'JenisKelamin' } },
          }),
          col('nama', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('namaBank', 'character varying(40)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
          col('nim', 'character varying(20)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('noHp', 'character varying(20)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('noRekening', 'character varying(40)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
          col('periode', 'character varying(20)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'data_sekretaris',
        columns: [
          col('alamat', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('angkatan', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('foto', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jabatan', 'character varying(60)', {
            notNull: true,
            default: lit('Sekretaris'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('jenisKelamin', '"JenisKelamin"', {
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'JenisKelamin' } },
          }),
          col('nama', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('nim', 'character varying(20)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('noHp', 'character varying(20)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('periode', 'character varying(20)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'disposisi_surat',
        columns: [
          col('batasWaktu', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('catatan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('dariId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('instruksi', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('kepadaId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('selesai', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('suratMasukId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'gambar',
        columns: [
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('deskripsi', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jenis', '"JenisGambar"', {
            notNull: true,
            default: lit('GRAFIK'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'JenisGambar' } },
          }),
          col('judul', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('lebar', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('mimeType', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('namaFile', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('path', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tinggi', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('ukuran', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('uploadedById', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'grafik_setting',
        columns: [
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('deskripsi', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('dibuatOlehId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('gambarId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jenis', '"JenisGrafik"', {
            notNull: true,
            default: lit('BAR'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'JenisGrafik' } },
          }),
          col('judul', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('konfigurasi', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('sumber', '"SumberGrafik"', {
            notNull: true,
            default: lit('KEUANGAN_BULANAN'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'SumberGrafik' } },
          }),
          col('tahun', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('tampilDiDashboard', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('urutan', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'kategori_pemasukan',
        columns: [
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('deskripsi', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nama', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'kategori_pengeluaran',
        columns: [
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('deskripsi', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nama', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'kategori_surat',
        columns: [
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('deskripsi', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('kode', 'character varying(20)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('nama', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'laporan_keuangan',
        columns: [
          col('catatan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('dibuatOlehId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('disetujuiAt', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('disetujuiOlehId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('filePath', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('judul', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('kode', 'character varying(40)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
          col('periodeMulai', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('periodeSelesai', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('saldoAkhir', 'numeric(15,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('saldoAwal', 'numeric(15,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('status', '"StatusLaporan"', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'StatusLaporan' } },
          }),
          col('totalPemasukan', 'numeric(15,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('totalPengeluaran', 'numeric(15,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'log_aktivitas',
        columns: [
          col('aksi', '"AksiLog"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'AksiLog' } },
          }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('ipAddress', 'character varying(45)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 45 } },
          }),
          col('keterangan', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('modul', 'character varying(50)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('userAgent', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'pemasukan',
        columns: [
          col('buktiPath', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('dibuatOlehId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('disetujuiAt', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('disetujuiOlehId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jumlah', 'numeric(15,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('kategoriId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('keterangan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('kode', 'character varying(40)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
          col('metode', '"MetodePembayaran"', {
            notNull: true,
            default: lit('TUNAI'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'MetodePembayaran' } },
          }),
          col('status', '"StatusTransaksi"', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'StatusTransaksi' } },
          }),
          col('sumberDana', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('tanggal', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'pengeluaran',
        columns: [
          col('buktiPath', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('dibuatOlehId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('disetujuiAt', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('disetujuiOlehId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jumlah', 'numeric(15,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 15, scale: 2 },
            },
          }),
          col('kategoriId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('keterangan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('kode', 'character varying(40)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
          col('metode', '"MetodePembayaran"', {
            notNull: true,
            default: lit('TUNAI'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'MetodePembayaran' } },
          }),
          col('penerima', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('status', '"StatusTransaksi"', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'StatusTransaksi' } },
          }),
          col('tanggal', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'sessions',
        columns: [
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('expiresAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ipAddress', 'character varying(45)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 45 } },
          }),
          col('token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userAgent', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'surat_keluar',
        columns: [
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('dibuatOlehId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('filePath', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('isiRingkas', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('kategoriId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('keterangan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('lampiran', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('noSurat', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('penandatangan', 'character varying(100)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('perihal', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('sifat', '"SifatSurat"', {
            notNull: true,
            default: lit('BIASA'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'SifatSurat' } },
          }),
          col('status', '"StatusSuratKeluar"', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'StatusSuratKeluar' } },
          }),
          col('tanggalSurat', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('tembusan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('tujuan', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'surat_masuk',
        columns: [
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('dibuatOlehId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('filePath', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('kategoriId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('keterangan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('lampiran', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('noAgenda', 'character varying(50)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('noSurat', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('pengirim', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('perihal', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('ringkasan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sifat', '"SifatSurat"', {
            notNull: true,
            default: lit('BIASA'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'SifatSurat' } },
          }),
          col('status', '"StatusSuratMasuk"', {
            notNull: true,
            default: lit('BARU'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'StatusSuratMasuk' } },
          }),
          col('tanggalSurat', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('tanggalTerima', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('lastLoginAt', 'timestamp(3)', {
          codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('role', '"Role"', {
          notNull: true,
          default: lit('SEKRETARIS'),
          codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'Role' } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('status', '"StatusAkun"', {
          notNull: true,
          default: lit('AKTIF'),
          codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'StatusAkun' } },
        }),
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'users',
        column: 'createdAt',
        type: 'timestamp(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'users',
        column: 'updatedAt',
        type: 'timestamp(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'users',
        column: 'username',
        type: 'character varying(50)',
      }),
      this.setNotNull({ schema: 'public', table: 'users', column: 'username' }),
      this.alterColumnType({
        schema: 'public',
        table: 'users',
        column: 'email',
        type: 'character varying(120)',
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'users',
        column: 'password',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'aktivitas_keuangan',
        index: 'aktivitas_keuangan_createdAt_idx',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'aktivitas_keuangan',
        index: 'aktivitas_keuangan_userId_idx',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'aktivitas_surat',
        index: 'aktivitas_surat_createdAt_idx',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'aktivitas_surat',
        index: 'aktivitas_surat_userId_idx',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'dashboard_snapshot',
        index: 'dashboard_snapshot_tahun_bulan_key',
        columns: ['tahun', 'bulan'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'data_bendahara',
        index: 'data_bendahara_nim_key',
        columns: ['nim'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'data_bendahara',
        index: 'data_bendahara_userId_key',
        columns: ['userId'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'data_sekretaris',
        index: 'data_sekretaris_nim_key',
        columns: ['nim'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'data_sekretaris',
        index: 'data_sekretaris_userId_key',
        columns: ['userId'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'disposisi_surat',
        index: 'disposisi_surat_suratMasukId_idx',
        columns: ['suratMasukId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'gambar',
        index: 'gambar_jenis_idx',
        columns: ['jenis'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'kategori_pemasukan',
        index: 'kategori_pemasukan_nama_key',
        columns: ['nama'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'kategori_pengeluaran',
        index: 'kategori_pengeluaran_nama_key',
        columns: ['nama'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'kategori_surat',
        index: 'kategori_surat_kode_key',
        columns: ['kode'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'kategori_surat',
        index: 'kategori_surat_nama_key',
        columns: ['nama'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'laporan_keuangan',
        index: 'laporan_keuangan_kode_key',
        columns: ['kode'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'laporan_keuangan',
        index: 'laporan_keuangan_periodeMulai_periodeSelesai_idx',
        columns: ['periodeMulai', 'periodeSelesai'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'log_aktivitas',
        index: 'log_aktivitas_createdAt_idx',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'log_aktivitas',
        index: 'log_aktivitas_modul_idx',
        columns: ['modul'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pemasukan',
        index: 'pemasukan_kode_key',
        columns: ['kode'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'pemasukan',
        index: 'pemasukan_status_idx',
        columns: ['status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pemasukan',
        index: 'pemasukan_tanggal_idx',
        columns: ['tanggal'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pengeluaran',
        index: 'pengeluaran_kode_key',
        columns: ['kode'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'pengeluaran',
        index: 'pengeluaran_status_idx',
        columns: ['status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pengeluaran',
        index: 'pengeluaran_tanggal_idx',
        columns: ['tanggal'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'sessions',
        index: 'sessions_expiresAt_idx',
        columns: ['expiresAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'sessions',
        index: 'sessions_token_key',
        columns: ['token'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'sessions',
        index: 'sessions_userId_idx',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'surat_keluar',
        index: 'surat_keluar_noSurat_key',
        columns: ['noSurat'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'surat_keluar',
        index: 'surat_keluar_status_idx',
        columns: ['status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'surat_keluar',
        index: 'surat_keluar_tanggalSurat_idx',
        columns: ['tanggalSurat'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'surat_masuk',
        index: 'surat_masuk_noAgenda_key',
        columns: ['noAgenda'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'surat_masuk',
        index: 'surat_masuk_status_idx',
        columns: ['status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'surat_masuk',
        index: 'surat_masuk_tanggalTerima_idx',
        columns: ['tanggalTerima'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'users',
        index: 'users_role_status_idx',
        columns: ['role', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'users',
        index: 'users_username_key',
        columns: ['username'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'users',
        index: 'users_email_key',
        columns: ['email'],
        extras: { unique: true },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'aktivitas_keuangan',
        foreignKey: {
          name: 'aktivitas_keuangan_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'aktivitas_keuangan',
        foreignKey: {
          name: 'aktivitas_keuangan_laporanId_fkey',
          columns: ['laporanId'],
          references: { schema: 'public', table: 'laporan_keuangan', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'aktivitas_keuangan',
        foreignKey: {
          name: 'aktivitas_keuangan_pemasukanId_fkey',
          columns: ['pemasukanId'],
          references: { schema: 'public', table: 'pemasukan', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'aktivitas_keuangan',
        foreignKey: {
          name: 'aktivitas_keuangan_pengeluaranId_fkey',
          columns: ['pengeluaranId'],
          references: { schema: 'public', table: 'pengeluaran', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'aktivitas_surat',
        foreignKey: {
          name: 'aktivitas_surat_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'aktivitas_surat',
        foreignKey: {
          name: 'aktivitas_surat_suratKeluarId_fkey',
          columns: ['suratKeluarId'],
          references: { schema: 'public', table: 'surat_keluar', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'aktivitas_surat',
        foreignKey: {
          name: 'aktivitas_surat_suratMasukId_fkey',
          columns: ['suratMasukId'],
          references: { schema: 'public', table: 'surat_masuk', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'data_bendahara',
        foreignKey: {
          name: 'data_bendahara_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'data_sekretaris',
        foreignKey: {
          name: 'data_sekretaris_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'disposisi_surat',
        foreignKey: {
          name: 'disposisi_surat_suratMasukId_fkey',
          columns: ['suratMasukId'],
          references: { schema: 'public', table: 'surat_masuk', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'disposisi_surat',
        foreignKey: {
          name: 'disposisi_surat_dariId_fkey',
          columns: ['dariId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'disposisi_surat',
        foreignKey: {
          name: 'disposisi_surat_kepadaId_fkey',
          columns: ['kepadaId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'gambar',
        foreignKey: {
          name: 'gambar_uploadedById_fkey',
          columns: ['uploadedById'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'grafik_setting',
        foreignKey: {
          name: 'grafik_setting_dibuatOlehId_fkey',
          columns: ['dibuatOlehId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'grafik_setting',
        foreignKey: {
          name: 'grafik_setting_gambarId_fkey',
          columns: ['gambarId'],
          references: { schema: 'public', table: 'gambar', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'laporan_keuangan',
        foreignKey: {
          name: 'laporan_keuangan_dibuatOlehId_fkey',
          columns: ['dibuatOlehId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'laporan_keuangan',
        foreignKey: {
          name: 'laporan_keuangan_disetujuiOlehId_fkey',
          columns: ['disetujuiOlehId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'log_aktivitas',
        foreignKey: {
          name: 'log_aktivitas_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pemasukan',
        foreignKey: {
          name: 'pemasukan_dibuatOlehId_fkey',
          columns: ['dibuatOlehId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pemasukan',
        foreignKey: {
          name: 'pemasukan_kategoriId_fkey',
          columns: ['kategoriId'],
          references: { schema: 'public', table: 'kategori_pemasukan', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pemasukan',
        foreignKey: {
          name: 'pemasukan_disetujuiOlehId_fkey',
          columns: ['disetujuiOlehId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pengeluaran',
        foreignKey: {
          name: 'pengeluaran_dibuatOlehId_fkey',
          columns: ['dibuatOlehId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pengeluaran',
        foreignKey: {
          name: 'pengeluaran_kategoriId_fkey',
          columns: ['kategoriId'],
          references: { schema: 'public', table: 'kategori_pengeluaran', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pengeluaran',
        foreignKey: {
          name: 'pengeluaran_disetujuiOlehId_fkey',
          columns: ['disetujuiOlehId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'sessions',
        foreignKey: {
          name: 'sessions_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'surat_keluar',
        foreignKey: {
          name: 'surat_keluar_dibuatOlehId_fkey',
          columns: ['dibuatOlehId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'surat_keluar',
        foreignKey: {
          name: 'surat_keluar_kategoriId_fkey',
          columns: ['kategoriId'],
          references: { schema: 'public', table: 'kategori_surat', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'surat_masuk',
        foreignKey: {
          name: 'surat_masuk_dibuatOlehId_fkey',
          columns: ['dibuatOlehId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'surat_masuk',
        foreignKey: {
          name: 'surat_masuk_kategoriId_fkey',
          columns: ['kategoriId'],
          references: { schema: 'public', table: 'kategori_surat', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
