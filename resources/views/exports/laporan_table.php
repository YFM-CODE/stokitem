<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title><?= htmlspecialchars($title ?? 'Laporan Sistem Stok Item'); ?></title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            color: #111827;
            margin: 24px;
        }
        .header-box {
            text-align: center;
            margin-bottom: 18px;
            border-bottom: 2px solid #111827;
            padding-bottom: 10px;
        }
        .header-box h2 {
            margin: 0 0 4px 0;
            font-size: 18px;
            text-transform: uppercase;
        }
        .header-box p {
            margin: 0;
            color: #4b5563;
            font-size: 11px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        th, td {
            border: 1px solid #374151;
            padding: 7px 10px;
            text-align: left;
        }
        th {
            background-color: #e5e7eb;
            font-weight: bold;
        }
        .no-print {
            margin-bottom: 16px;
            display: flex;
            gap: 10px;
        }
        .btn-print {
            padding: 8px 14px;
            background: #1f2937;
            color: #fff;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: bold;
        }
        @media print {
            .no-print { display: none !important; }
            body { margin: 0; }
        }
    </style>
</head>
<body>
    <?php if (($mode ?? '') === 'pdf'): ?>
        <div class="no-print">
            <button class="btn-print" onclick="window.print()">🖨️ Cetak / Simpan sebagai PDF</button>
        </div>
    <?php endif; ?>

    <div class="header-box">
        <h2><?= htmlspecialchars($title ?? 'Laporan Inventaris'); ?></h2>
        <p>Sistem Informasi Stok Item — Dicetak pada: <?= date('d/m/Y H:i'); ?> WIB</p>
    </div>

    <table>
        <thead>
            <tr>
                <?php foreach (($headers ?? []) as $h): ?>
                    <th><?= htmlspecialchars($h); ?></th>
                <?php endforeach; ?>
            </tr>
        </thead>
        <tbody>
            <?php if (empty($rows)): ?>
                <tr>
                    <td colspan="<?= count($headers ?? [1]); ?>" style="text-align: center;">Tidak ada data.</td>
                </tr>
            <?php else: ?>
                <?php foreach ($rows as $row): ?>
                    <tr>
                        <?php foreach ($row as $cell): ?>
                            <td><?= htmlspecialchars(Security::escapeSpreadsheetCell($cell)); ?></td>
                        <?php endforeach; ?>
                    </tr>
                <?php endforeach; ?>
            <?php endif; ?>
        </tbody>
    </table>

    <?php if (($mode ?? '') === 'pdf'): ?>
        <script>
            window.addEventListener('load', function () {
                window.print();
            });
        </script>
    <?php endif; ?>
</body>
</html>
