const cafe = ["Kopi Nako", "Kopi Sobat", "Rain District", "Cahaya Abadi"];
const kriteria = ["Kecepatan WiFi", "Kenyamanan Tempat", "Harga Menu", "Ketenangan", "Stop Kontak"];
const tipeKrit = ["benefit", "benefit", "cost", "benefit", "benefit"];

const cafeTag = {
    "Kopi Nako": "estetik · WiFi cepat · agak ramai",
    "Kopi Sobat": "luas & teduh · ramah kantong · banyak pohon",
    "Rain District": "viral · termurah · sering padat",
    "Cahaya Abadi": "termurah · vibes warkop · ramai"
};

const bobotPakar = [0.45, 0.30, 0.25];

// Penilaian dari 3 pakar (matriks: cafe x kriteria)
const nilai = [
    // Pakar 1 - Mahasiswa
    [
        [4, 4, 4, 3, 5],
        [4, 4, 2, 3, 5],
        [4, 4, 2, 3, 5],
        [3, 3, 1, 2, 3]
    ],
    // Pakar 2 - Dosen
    [
        [4, 5, 4, 3, 5],
        [3, 4, 2, 4, 4],
        [3, 4, 2, 2, 4],
        [2, 3, 1, 2, 2]
    ],
    // Pakar 3 - Reviewer cafe
    [
        [5, 5, 4, 3, 4],
        [4, 4, 2, 3, 4],
        [4, 4, 2, 3, 5],
        [3, 3, 1, 2, 3]
    ]
];

const labelSkala = { 
    1: "Ga penting", 
    2: "Kurang penting", 
    3: "Cukup penting", 
    4: "Penting", 
    5: "Sangat penting" 
};

// Event listener untuk update label slider secara real-time
document.querySelectorAll('.slider').forEach(slider => {
    slider.addEventListener('input', e => {
        const idx = e.target.dataset.idx;
        const val = parseInt(e.target.value);
        document.getElementById('v' + idx).textContent = `${val} — ${labelSkala[val]}`;
    });
});

function hitungKMKK(bobotUserKriteria) {
    const nCafe = cafe.length, nKrit = kriteria.length;
    const matriks = Array.from({ length: nCafe }, () => Array(nKrit).fill(0));
    
    // Gabungkan penilaian pakar dengan bobot pakar
    for (let i = 0; i < nCafe; i++) {
        for (let j = 0; j < nKrit; j++) {
            for (let k = 0; k < bobotPakar.length; k++) {
                matriks[i][j] += bobotPakar[k] * nilai[k][i][j];
            }
        }
    }

    // Normalisasi bobot dari input user
    const totalBobot = bobotUserKriteria.reduce((a, b) => a + b, 0);
    const bobotNorm = bobotUserKriteria.map(w => w / totalBobot);

    // Normalisasi Matriks (Metode Max/Min)
    const matriksNorm = Array.from({ length: nCafe }, () => Array(nKrit).fill(0));
    for (let j = 0; j < nKrit; j++) {
        const kolom = matriks.map(row => row[j]);
        if (tipeKrit[j] === "benefit") {
            const maxVal = Math.max(...kolom);
            for (let i = 0; i < nCafe; i++) matriksNorm[i][j] = matriks[i][j] / maxVal;
        } else {
            const minVal = Math.min(...kolom);
            for (let i = 0; i < nCafe; i++) matriksNorm[i][j] = minVal / matriks[i][j];
        }
    }

    // Hitung skor akhir dengan menjumlahkan (Nilai Ternormalisasi * Bobot Ternormalisasi)
    const skor = matriksNorm.map(row =>
        row.reduce((sum, v, j) => sum + v * bobotNorm[j], 0)
    );

    return { matriks, matriksNorm, bobotNorm, skor };
}

function renderHasil() {
    const bobotUser = [];
    for (let i = 0; i < 5; i++) {
        bobotUser.push(parseInt(document.querySelector(`.slider[data-idx="${i}"]`).value));
    }

    const { matriks, matriksNorm, bobotNorm, skor } = hitungKMKK(bobotUser);

    const ranking = skor
        .map((s, i) => ({ idx: i, nama: cafe[i], skor: s }))
        .sort((a, b) => b.skor - a.skor);

    const maxSkor = ranking[0].skor;

    const rankList = document.getElementById('ranking-list');
    rankList.innerHTML = '';
    
    ranking.forEach((r, pos) => {
        const isWinner = pos === 0;
        const widthPct = (r.skor / maxSkor * 100).toFixed(1);
        const row = document.createElement('div');
        row.className = 'rank-row' + (isWinner ? ' winner' : '');
        row.innerHTML = `
            <div class="rank-num">${String(pos + 1).padStart(2, '0')}</div>
            <div>
                <div class="rank-name">${r.nama}</div>
                <div class="rank-tag">${cafeTag[r.nama]}</div>
            </div>
            <div class="rank-bar"><div class="rank-bar-fill" style="width:0%"></div></div>
            <div class="rank-score">${r.skor.toFixed(4)}</div>
        `;
        rankList.appendChild(row);
        
        // Animasi bar pengisi
        setTimeout(() => {
            row.querySelector('.rank-bar-fill').style.width = widthPct + '%';
        }, 100 + pos * 150);
    });

    const winner = ranking[0];
    const runnerUp = ranking[1];
    const gap = winner.skor - runnerUp.skor;

    const prioritasIdx = bobotUser
        .map((w, i) => ({ w, krit: kriteria[i].toLowerCase() }))
        .sort((a, b) => b.w - a.w);
    const top2 = prioritasIdx.slice(0, 2).map(p => p.krit).join(' dan ');

    let kalimatKesimpulan;
    if (gap < 0.02) {
        kalimatKesimpulan = `Persaingan ketat banget di posisi atas — ${winner.nama} dan ${runnerUp.nama} cuma beda tipis ${gap.toFixed(4)} poin. Dua-duanya layak dipilih, tinggal pilih yang lokasinya paling deket aja.`;
    } else if (gap < 0.05) {
        kalimatKesimpulan = `${winner.nama} jadi pilihan terbaik buatmu, tapi ${runnerUp.nama} juga masih oke kalau yang pertama lagi penuh.`;
    } else {
        kalimatKesimpulan = `${winner.nama} unggul cukup jelas dari pilihan lainnya buat preferensimu yang menekankan ${top2}.`;
    }

    document.getElementById('conclusion-box').innerHTML = `
        <div class="eyebrow">Rekomendasi</div>
        <h3>Cafe paling cocok buatmu adalah <em>${winner.nama}</em>.</h3>
        <p>
            Dengan skor akhir <strong>${winner.skor.toFixed(4)}</strong>, ${winner.nama} cocok buat
            preferensimu yang mengutamakan <strong>${top2}</strong>. ${kalimatKesimpulan}
        </p>
    `;

    // Render tabel detail kalkulasi
    let detailHTML = `
        <div style="margin-top:20px;">
            <p style="margin-bottom:14px; color:var(--ink-soft); font-size:.92rem;">
                <strong>Bobot kriteria ternormalisasi:</strong>
                ${kriteria.map((k, i) => `${k}: ${bobotNorm[i].toFixed(4)}`).join(' · ')}
            </p>

            <p style="margin-top:18px; margin-bottom:8px; font-family:'DM Mono',monospace; font-size:.72rem; text-transform:uppercase; letter-spacing:.15em; color:var(--mustard-2);">
                Matriks keputusan (gabungan 3 pakar)
            </p>
            <div class="tabel-wrapper">
                <table>
                    <thead><tr><th>Cafe</th>${kriteria.map(k => `<th>${k}</th>`).join('')}</tr></thead>
                    <tbody>
                        ${cafe.map((c, i) =>
                            `<tr><td class="nama-baris">${c}</td>${matriks[i].map(v => `<td class="num">${v.toFixed(2)}</td>`).join('')}</tr>`
                        ).join('')}
                    </tbody>
                </table>
            </div>

            <p style="margin-top:18px; margin-bottom:8px; font-family:'DM Mono',monospace; font-size:.72rem; text-transform:uppercase; letter-spacing:.15em; color:var(--mustard-2);">
                Matriks ternormalisasi
            </p>
            <div class="tabel-wrapper">
                <table>
                    <thead><tr><th>Cafe</th>${kriteria.map(k => `<th>${k}</th>`).join('')}</tr></thead>
                    <tbody>
                        ${cafe.map((c, i) =>
                            `<tr><td class="nama-baris">${c}</td>${matriksNorm[i].map(v => `<td class="num">${v.toFixed(4)}</td>`).join('')}</tr>`
                        ).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    document.getElementById('detail-content').innerHTML = detailHTML;

    // Tampilkan section hasil
    document.getElementById('hasil').classList.add('show');
    setTimeout(() => {
        document.getElementById('hasil').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
}

// Event listener untuk tombol hitung dan reset
document.getElementById('btn-hitung').addEventListener('click', renderHasil);

document.getElementById('btn-reset').addEventListener('click', () => {
    document.querySelectorAll('.slider').forEach(s => {
        s.value = 3;
        const idx = s.dataset.idx;
        document.getElementById('v' + idx).textContent = '3 — Cukup penting';
    });
    document.getElementById('hasil').classList.remove('show');
});