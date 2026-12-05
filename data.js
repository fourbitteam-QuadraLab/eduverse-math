export const CHARACTERS = [
    {
        id: 'arka',
        name: 'Arka',
        role: 'Penjelajah Rimba',
        color: 0x2ec4b6,
        accentColor: 0xffbe0b,
        hatType: 'explorer',
        speedBonus: 1.05
    },
    {
        id: 'lyra',
        name: 'Lyra',
        role: 'Penyihir Kristal',
        color: 0x7209b7,
        accentColor: 0x4cc9f0,
        hatType: 'wizard',
        speedBonus: 1.0
    },
    {
        id: 'bima',
        name: 'Bima',
        role: 'Navigator Nusantara',
        color: 0xe63946,
        accentColor: 0xffd166,
        hatType: 'sailor',
        speedBonus: 1.05
    }
];

export const GAME_MODES = {
    fantasy: {
        id: 'fantasy',
        title: 'Fantasy Adventure',
        defaultCharIndex: 1,
        skyColor: 0x4cc9f0,
        fogColor: 0x90e0ef,
        briefingDesc: 'Jelajahi 4 wilayah negeri dongeng penuh warna dan pecahkan teka-teki Persamaan Kuadrat di setiap gerbang.',
        regions: [
            {
                id: 1,
                icon: '🌲',
                name: 'Wilayah 1: Hutan Ajaib',
                summary: 'Rimba hijau bercahaya dengan jamur berbintik, kelinci coklat, tupai pemakan kacang, dan bunga warna-warni.',
                gateName: 'Gerbang Rimba Ajaib',
                zStart: 12,
                zEnd: -34,
                gateZ: -32,
                signboard: {
                    title: 'Papan Petunjuk Hutan Ajaib',
                    body: 'Selamat datang di Hutan Ajaib! Lompati batang kayu tumbang dengan [Spasi], kumpulkan kristal, dan buka gerbang menuju Jembatan Berkabut.'
                },
                mystery: {
                    title: 'Batu Rune Akar Pemfaktoran',
                    body: 'Untuk memfaktorkan x² + bx + c = 0, carilah dua bilangan yang hasil kalinya c dan jumlahnya b.'
                },
                question: {
                    equation: 'Tentukan akar-akar persamaan kuadrat: x² - 5x + 6 = 0',
                    options: ['x = 2 atau x = 3', 'x = -2 atau x = -3', 'x = 1 atau x = 6', 'x = -1 atau x = 6'],
                    correctIndex: 0,
                    explanation: '(x - 2)(x - 3) = 0 sehingga diperoleh x = 2 atau x = 3.',
                    hint: 'Cari dua bilangan yang jika dikalikan hasilnya +6 dan jika dijumlahkan hasilnya -5.'
                }
            },
            {
                id: 2,
                icon: '🌉',
                name: 'Wilayah 2: Jembatan Berkabut',
                summary: 'Jembatan kayu berlentera emas yang membentang di atas lembah sungai biru berkabut.',
                gateName: 'Gerbang Jembatan Kabut',
                zStart: -34,
                zEnd: -70,
                gateZ: -68,
                signboard: {
                    title: 'Peringatan Jembatan Berkabut',
                    body: 'Berjalanlah di atas papan jembatan berlentera menuju Gua Naga. Hati-hati terhadap kabut tebal di sisi jurang!'
                },
                mystery: {
                    title: 'Lentera Rumus Diskriminan',
                    body: 'Nilai diskriminan D = b² - 4ac menentukan jenis akar persamaan kuadrat. Jika D > 0, terdapat dua akar real berbeda.'
                },
                question: {
                    equation: 'Hitung nilai diskriminan (D) dari persamaan: 2x² - 4x - 6 = 0',
                    options: ['D = 64', 'D = -32', 'D = 16', 'D = 48'],
                    correctIndex: 0,
                    explanation: 'D = b² - 4ac = (-4)² - 4(2)(-6) = 16 + 48 = 64.',
                    hint: 'Gunakan rumus D = b² - 4ac dengan a = 2, b = -4, dan c = -6.'
                }
            },
            {
                id: 3,
                icon: '🐉',
                name: 'Wilayah 3: Gua Naga',
                summary: 'Gua kristal ungu berkilau tempat naga penjaga tertidur menjaga 3 telur di sarangnya.',
                gateName: 'Gerbang Gua Naga',
                zStart: -70,
                zEnd: -106,
                gateZ: -104,
                signboard: {
                    title: 'Peringatan Sarang Naga',
                    body: 'Jangan berlari di dekat sarang naga! Jika naga terbangun, ia akan menyemburkan api merah lalu terbang berputar sebelum tidur kembali.'
                },
                mystery: {
                    title: 'Kristal Hangat Sarang Naga',
                    body: 'Jumlah akar persamaan ax² + bx + c = 0 adalah x₁ + x₂ = -b/a, sedangkan hasil kalinya x₁ · x₂ = c/a.'
                },
                question: {
                    equation: 'Jika x₁ dan x₂ adalah akar-akar x² - 7x + 10 = 0, berapakah nilai x₁ + x₂?',
                    options: ['7', '-7', '10', '-10'],
                    correctIndex: 0,
                    explanation: 'x₁ + x₂ = -b/a = -(-7)/1 = 7.',
                    hint: 'Ingat rumus jumlah akar persamaan kuadrat: x₁ + x₂ = -b/a.'
                }
            },
            {
                id: 4,
                icon: '🗼',
                name: 'Wilayah 4: Mercusuar Cahaya',
                summary: 'Berlayar melintasi lautan biru menuju menara mercusuar tinggi dan portal cahaya akhir.',
                gateName: 'Portal Mercusuar Cahaya',
                zStart: -106,
                zEnd: -148,
                gateZ: -134,
                signboard: {
                    title: 'Dermaga Mercusuar Cahaya',
                    body: 'Naiki kapal petualang menuju Mercusuar Cahaya dan aktifkan portal transparan dengan menjawab tantangan terakhir!'
                },
                mystery: {
                    title: 'Kompas Titik Puncak Parabola',
                    body: 'Sumbu simetri grafik fungsi kuadrat f(x) = ax² + bx + c berada pada x = -b / (2a).'
                },
                question: {
                    equation: 'Tentukan sumbu simetri fungsi kuadrat: f(x) = x² - 6x + 8',
                    options: ['x = 3', 'x = -3', 'x = 6', 'x = 4'],
                    correctIndex: 0,
                    explanation: 'x = -b/(2a) = -(-6)/(2·1) = 6/2 = 3.',
                    hint: 'Gunakan rumus sumbu simetri x = -b / (2a).'
                }
            }
        ]
    },

    nusantara: {
        id: 'nusantara',
        title: 'Nusantara Adventure',
        defaultCharIndex: 2,
        skyColor: 0x38bdf8,
        fogColor: 0xbae6fd,
        briefingDesc: 'Telusuri keindahan 4 ikon alam Indonesia sambil menaklukkan soal Persamaan Kuadrat di setiap gerbang.',
        regions: [
            {
                id: 1,
                icon: '🌴',
                name: 'Wilayah 1: Hutan Kalimantan',
                summary: 'Rimba tropis lebat dengan pohon pisang berbuah kuning, monyet kecil lucu, dan kupu-kupu warna-warni.',
                gateName: 'Gerbang Rimba Kalimantan',
                zStart: 12,
                zEnd: -34,
                gateZ: -32,
                signboard: {
                    title: 'Papan Informasi Hutan Kalimantan',
                    body: 'Selamat datang di Hutan Tropis Kalimantan! Nikmati suasana rimba yang asri dan jawab tantangan di gerbang pertama.'
                },
                mystery: {
                    title: 'Prasasti Anggrek Hitam',
                    body: 'Persamaan kuadrat memiliki bentuk umum ax² + bx + c = 0 dengan a ≠ 0.'
                },
                question: {
                    equation: 'Akar-akar dari persamaan kuadrat x² - 9 = 0 adalah...',
                    options: ['x = 3 atau x = -3', 'x = 9 atau x = -9', 'x = 3 saja', 'x = 0 atau x = 9'],
                    correctIndex: 0,
                    explanation: 'x² - 9 = (x - 3)(x + 3) = 0, sehingga x = 3 atau x = -3.',
                    hint: 'Gunakan selisih dua kuadrat: a² - b² = (a - b)(a + b).'
                }
            },
            {
                id: 2,
                icon: '🌋',
                name: 'Wilayah 2: Pegunungan Jawa',
                summary: 'Jalur pegunungan berbatu vulkanik dengan semak hijau dan kabut tipis di puncak gunung.',
                gateName: 'Gerbang Puncak Jawa',
                zStart: -34,
                zEnd: -70,
                gateZ: -68,
                signboard: {
                    title: 'Peringatan Jalur Pegunungan',
                    body: 'Tetap berada di jalur batu menuju Puncak Jawa. Perhatikan bebatuan vulkanik di kanan dan kiri jalan.'
                },
                mystery: {
                    title: 'Batu Prasasti Kawah',
                    body: 'Jika x = p adalah akar persamaan kuadrat, maka substitusi x = p akan menghasilkan nilai 0.'
                },
                question: {
                    equation: 'Salah satu akar persamaan x² + 3x - 10 = 0 adalah...',
                    options: ['x = 2', 'x = 5', 'x = -2', 'x = 10'],
                    correctIndex: 0,
                    explanation: '(x + 5)(x - 2) = 0, sehingga akar-akarnya adalah x = -5 atau x = 2.',
                    hint: 'Faktorkan x² + 3x - 10 menjadi (x + ...)(x - ...) = 0.'
                }
            },
            {
                id: 3,
                icon: '🦎',
                name: 'Wilayah 3: Pulau Komodo',
                summary: 'Padang sabana eksotis dengan danau kecil berbatu tempat komodo beristirahat dan minum air.',
                gateName: 'Gerbang Sabana Komodo',
                zStart: -70,
                zEnd: -106,
                gateZ: -104,
                signboard: {
                    title: 'Papan Konservasi Pulau Komodo',
                    body: 'Amati dua komodo di habitat alaminya di dekat semak sabana dan tepi danau kecil sebelum menuju gerbang.'
                },
                mystery: {
                    title: 'Relik Sabana Komodo',
                    body: 'Hasil kali akar-akar persamaan kuadrat ax² + bx + c = 0 dirumuskan dengan x₁ · x₂ = c/a.'
                },
                question: {
                    equation: 'Tentukan hasil kali akar-akar persamaan: 3x² - 6x + 12 = 0',
                    options: ['4', '2', '-2', '12'],
                    correctIndex: 0,
                    explanation: 'x₁ · x₂ = c/a = 12/3 = 4.',
                    hint: 'Bagi konstanta c = 12 dengan koefisien a = 3.'
                }
            },
            {
                id: 4,
                icon: '🏝️',
                name: 'Wilayah 4: Raja Ampat',
                summary: 'Jembatan kayu di atas laut biru jernih, gugusan pulau karst hijau, perahu layar, dan portal bahari.',
                gateName: 'Portal Bahari Raja Ampat',
                zStart: -106,
                zEnd: -148,
                gateZ: -134,
                signboard: {
                    title: 'Dermaga Kayu Raja Ampat',
                    body: 'Susuri jembatan kayu di atas laut biru Raja Ampat menuju portal cahaya transparan di ujung dermaga!'
                },
                mystery: {
                    title: 'Mutiara Kepulauan Raja Ampat',
                    body: 'Persamaan kuadrat yang memiliki akar x₁ dan x₂ dapat disusun dengan x² - (x₁ + x₂)x + (x₁ · x₂) = 0.'
                },
                question: {
                    equation: 'Persamaan kuadrat yang akar-akarnya 4 dan -1 adalah...',
                    options: ['x² - 3x - 4 = 0', 'x² + 3x - 4 = 0', 'x² - 4x + 1 = 0', 'x² + 4x - 1 = 0'],
                    correctIndex: 0,
                    explanation: '(x - 4)(x + 1) = x² - 3x - 4 = 0.',
                    hint: 'Kalikan (x - 4)(x + 1).'
                }
            }
        ]
    }
};