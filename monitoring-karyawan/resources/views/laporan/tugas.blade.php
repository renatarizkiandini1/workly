<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Laporan Tugas Karyawan</title>
    <style>
        body { font-family: Arial, sans-serif; font-size: 12px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #4F80FF; padding-bottom: 10px; }
        .header h1 { color: #4F80FF; margin: 5px 0; }
        .info { margin-bottom: 20px; }
        .karyawan-info { background: #f0f7ff; padding: 15px; border-radius: 8px; margin-bottom: 20px; border: 1px solid #4F80FF; }
        .karyawan-info h3 { margin: 0 0 10px 0; color: #4F80FF; }
        .summary { display: table; width: 100%; margin-bottom: 20px; }
        .summary-item { display: table-cell; width: 25%; text-align: center; padding: 15px; background: #f5f5f5; border: 1px solid #ddd; }
        .summary-item h3 { margin: 0; color: #666; font-size: 11px; }
        .summary-item p { margin: 5px 0 0 0; font-size: 24px; font-weight: bold; color: #4F80FF; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th { background: #4F80FF; color: white; padding: 10px; text-align: left; font-size: 11px; }
        td { padding: 8px; border-bottom: 1px solid #ddd; font-size: 10px; }
        tr:nth-child(even) { background: #f9f9f9; }
        .status { padding: 3px 8px; border-radius: 3px; font-size: 9px; font-weight: bold; }
        .status-selesai { background: #d1fae5; color: #065f46; }
        .status-progres { background: #fef3c7; color: #92400e; }
        .status-belum { background: #fee2e2; color: #991b1b; }
        .footer { text-align: center; margin-top: 30px; padding-top: 10px; border-top: 1px solid #ddd; font-size: 10px; color: #666; }
    </style>
</head>
<body>
    <div class="header">
        <h1>WORKLY</h1>
        @if(isset($isSpecificKaryawan) && $isSpecificKaryawan)
            <p>Laporan Monitoring Tugas Karyawan - {{ $karyawan->nama }}</p>
        @else
            <p>Laporan Monitoring Tugas Karyawan</p>
        @endif
    </div>

    <div class="info">
        <p><strong>Mentor:</strong> {{ $mentor->nama }}</p>
        <p><strong>Tanggal Cetak:</strong> {{ $tanggal }}</p>
    </div>

    @if(isset($isSpecificKaryawan) && $isSpecificKaryawan)
    <div class="karyawan-info">
        <h3>Detail Karyawan</h3>
        <p><strong>Nama:</strong> {{ $karyawan->nama }}</p>
        <p><strong>Departemen:</strong> {{ $karyawan->departemen }}</p>
        <p><strong>Posisi:</strong> {{ $karyawan->jabatan }}</p>
    </div>
    @endif

    <h2 style="color: #4F80FF; border-bottom: 2px solid #4F80FF; padding-bottom: 5px;">Ringkasan</h2>
    <div class="summary">
        <div class="summary-item">
            <h3>Total Tugas</h3>
            <p>{{ $summary['totalTugas'] }}</p>
        </div>
        <div class="summary-item">
            <h3>Progres</h3>
            <p style="color: #f59e0b;">{{ $summary['progres'] }}</p>
        </div>
        <div class="summary-item">
            <h3>Selesai</h3>
            <p style="color: #10b981;">{{ $summary['selesai'] }}</p>
        </div>
        <div class="summary-item">
            <h3>Belum</h3>
            <p style="color: #ef4444;">{{ $summary['belum'] }}</p>
        </div>
    </div>

    @if(isset($isSpecificKaryawan) && $isSpecificKaryawan)
    <h2 style="color: #4F80FF; border-bottom: 2px solid #4F80FF; padding-bottom: 5px;">Daftar Tugas - {{ $karyawan->nama }}</h2>
    <table>
        <thead>
            <tr>
                <th>Judul Tugas</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Progress</th>
            </tr>
        </thead>
        <tbody>
            @foreach($tugas as $t)
            <tr>
                <td>{{ $t->judul_tugas }}</td>
                <td>{{ \Carbon\Carbon::parse($t->deadline)->format('d/m/Y') }}</td>
                <td>
                    <span class="status status-{{ strtolower($t->status) }}">
                        {{ $t->status }}
                    </span>
                </td>
                <td>{{ $t->progres }}%</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @else
    <h2 style="color: #4F80FF; border-bottom: 2px solid #4F80FF; padding-bottom: 5px;">Performa Karyawan</h2>
    <table>
        <thead>
            <tr>
                <th>Nama Karyawan</th>
                <th>Departemen</th>
                <th>Total Tugas</th>
                <th>Selesai</th>
                <th>Progres</th>
                <th>Belum</th>
                <th>% Selesai</th>
            </tr>
        </thead>
        <tbody>
            @foreach($karyawan as $k)
            <tr>
                <td>{{ $k->nama }}</td>
                <td>{{ $k->departemen }}</td>
                <td>{{ $k->total_tugas }}</td>
                <td>{{ $k->selesai }}</td>
                <td>{{ $k->progres }}</td>
                <td>{{ $k->belum }}</td>
                <td>{{ $k->total_tugas > 0 ? round(($k->selesai / $k->total_tugas) * 100) : 0 }}%</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <h2 style="color: #4F80FF; border-bottom: 2px solid #4F80FF; padding-bottom: 5px;">Daftar Tugas</h2>
    <table>
        <thead>
            <tr>
                <th>Judul Tugas</th>
                <th>Karyawan</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Progress</th>
            </tr>
        </thead>
        <tbody>
            @foreach($tugas as $t)
            <tr>
                <td>{{ $t->judul_tugas }}</td>
                <td>{{ $t->karyawan->nama ?? '-' }}</td>
                <td>{{ \Carbon\Carbon::parse($t->deadline)->format('d/m/Y') }}</td>
                <td>
                    <span class="status status-{{ strtolower($t->status) }}">
                        {{ $t->status }}
                    </span>
                </td>
                <td>{{ $t->progres }}%</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @endif

    <div class="footer">
        <p>Dokumen ini digenerate otomatis oleh sistem WORKLY pada {{ $tanggal }}</p>
    </div>
</body>
</html>