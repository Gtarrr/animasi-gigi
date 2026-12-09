/**
 * data.js - Database Pengetahuan Anatomi Gigi, Edukasi & Mitos vs Fakta
 * Format: Vanilla JS Object
 */

const DENTAL_DATA = {
  // 4 Jenis Utama Gigi Manusia (32 Gigi Dewasa: 8 Seri, 4 Taring, 8 Premolar, 12 Molar)
  toothTypes: {
    incisor: {
      id: "incisor",
      name: "Gigi Seri (Insisivus)",
      latinName: "Dentes Incisivi",
      count: "8 Gigi (4 Atas, 4 Bawah)",
      rootsCount: "1 Akar Tunggal",
      functionTitle: "Memotong & Menggigit Makanan",
      badge: "Gigi Depan • Pemotong",
      color: "#38bdf8",
      summary: "Terletak di bagian paling depan lengkung rahang dengan tepi mahkota tipis dan pipih menyerupai pahat untuk memotong makanan saat gigitan pertama.",
      characteristics: [
        "Memiliki tepi kunyah tajam dan pipih (incisal edge) tanpa tonjolan cusp.",
        "Ditopang oleh 1 akar tunggal berbentuk kerucut yang panjang dan lurus.",
        "Sangat berperan dalam estetika senyuman serta artikulasi pengucapan huruf (seperti F, V, S, dan T)."
      ],
      speechText: "Gigi seri terletak di bagian paling depan mulut, berjumlah delapan buah. Bentuk mahkotanya pipih seperti pahat, berfungsi untuk memotong makanan dan membantu kejelasan bicara."
    },
    canine: {
      id: "canine",
      name: "Gigi Taring (kaninus)",
      latinName: "Dentes Canini",
      count: "4 Gigi (2 Atas, 2 Bawah)",
      rootsCount: "1 Akar Terpanjang & Terkuat",
      functionTitle: "Merobek & Mencabik Makanan",
      badge: "Sudut Rahang • Pencabik",
      color: "#f43f5e",
      summary: "Berada di sudut lengkung gigi dengan 1 puncak mahkota (cusp) yang runcing dan kokoh untuk mencengkeram serta merobek makanan berserat atau keras.",
      characteristics: [
        "Memiliki 1 ujung puncak mahkota lancip (single pointed cusp) yang tebal.",
        "Memiliki akar tunggal paling panjang di antara seluruh gigi manusia (hingga 1,7 kali tinggi mahkotanya), memberikan stabilitas luar biasa di sudut rahang.",
        "Menjadi pemandu gerakan rahang ke samping saat mengunyah (Canine Guidance)."
      ],
      speechText: "Gigi taring terletak di sudut lengkung mulut, berjumlah empat buah. Mahkotanya runcing untuk merobek makanan dan memiliki akar paling panjang serta paling kokoh."
    },
    premolar: {
      id: "premolar",
      name: "Gigi Geraham Kecil (Premolar)",
      latinName: "Dentes Praemolares",
      count: "8 Gigi (4 Atas, 4 Bawah)",
      rootsCount: "1 - 2 Cabang Akar",
      functionTitle: "Meremukkan & Menghancurkan",
      badge: "Transisi • Penghancur",
      color: "#a855f7",
      summary: "Gigi transisi di antara gigi taring dan geraham besar yang memiliki 2 puncak tonjolan (bicuspid) untuk meremukkan potongan makanan menjadi bagian lebih kecil.",
      characteristics: [
        "Permukaan kunyah memiliki 2 tonjolan utama (Bukal dan Lingual/Palatal) yang dipisahkan celah tengah.",
        "Umumnya memiliki 1 akar tunggal (atau 2 cabang akar pada premolar pertama rahang atas).",
        "Hanya ada pada susunan gigi dewasa (menggantikan posisi gigi geraham susu anak-anak)."
      ],
      speechText: "Gigi geraham kecil atau premolar berjumlah delapan buah dan memiliki dua tonjolan puncak. Fungsinya membantu taring merobek sekaligus meremukkan makanan sebelum digiling halus."
    },
    molar: {
      id: "molar",
      name: "Gigi Geraham Besar (Molar)",
      latinName: "Dentes Molares",
      count: "12 Gigi (6 Atas, 6 Bawah)",
      rootsCount: "2 - 3 Cabang Akar Kokoh",
      functionTitle: "Menghancurkan & Mengunyah Halus",
      badge: "Belakang • Penggiling Utama",
      color: "#10b981",
      summary: "Gigi terbesar dan terkuat di bagian paling belakang mulut dengan permukaan kunyah lebar berlekuk (4–5 cusp) untuk menghancurkan makanan hingga halus sebelum ditelan.",
      characteristics: [
        "Memiliki mahkota lebar berbentuk kuboid dengan 4 hingga 5 tonjolan cusp serta celah fissure yang dalam.",
        "Ditopang oleh 2 cabang akar besar (Mesial & Distal pada rahang bawah) atau 3 cabang akar (pada rahang atas) untuk menahan beban kunyah hingga puluhan kilogram.",
        "Celah fissure yang sempit membuat gigi molar paling rentan mengalami penumpukan plak dan karies gigi."
      ],
      speechText: "Gigi geraham besar atau molar berjumlah dua belas buah di bagian belakang rahang. Memiliki mahkota lebar dengan empat puncak dan cabang akar ganda untuk menggiling makanan hingga halus."
    }
  },

  // Data Anatomi Gigi & Mulut
  anatomy: {
    enamel: {
      id: "enamel",
      name: "Email Gigi (Enamel)",
      latinName: "Substantia Adamantina",
      category: "Lapisan Luar",
      color: "#e2f1f8",
      summary: "Lapisan terluar gigi dan merupakan jaringan terkeras serta paling termineralisasi di seluruh tubuh manusia.",
      details: [
        "Email gigi tersusun atas 96% mineral hidroksiapatit, 1% protein organik, dan 3% air.",
        "Meskipun lebih keras daripada tulang, email tidak memiliki sel hidup, sehingga jika rusak atau terkikis (erosi), tubuh TIDAK dapat menumbuhkannya kembali secara alami.",
        "Berfungsi sebagai benteng pertahanan utama melawan bakteri pembusuk, asam makanan, serta tekanan kunyah yang mencapai puluhan kilogram."
      ],
      issues: [
        {
          name: "Karies Gigi (Gigi Berlubang)",
          desc: "Asam hasil metabolisme bakteri memakan mineral email hingga terbentuk lubang mikro yang kian membesar."
        },
        {
          name: "Erosi Asam",
          desc: "Pengikisan email akibat konsumsi berlebih minuman bersoda, jus buah asam, atau asam lambung (GERD)."
        }
      ],
      careTips: [
        "Gunakan pasta gigi berfluoride untuk membantu proses remineralisasi email.",
        "Batasi konsumsi makanan/minuman manis dan asam.",
        "Tunggu 30 menit setelah makan asam sebelum menyikat gigi agar email yang melunak tidak terkikis sikat."
      ],
      speechText: "Email gigi adalah lapisan terluar gigi dan merupakan jaringan terkeras di tubuh manusia. Email melindungi gigi dari kuman dan asam makanan. Rawat email dengan pasta gigi berfluoride dan kurangi minuman manis."
    },
    dentin: {
      id: "dentin",
      name: "Dentin (Tulang Gigi)",
      latinName: "Substantia Eburnea",
      category: "Lapisan Tengah",
      color: "#f5e6a3",
      summary: "Lapisan tebal di bawah email yang berwarna kekuningan dan memiliki ribuan saluran mikroskopis menuju saraf.",
      details: [
        "Dentin membentuk bagian terbesar dari struktur mahkota dan akar gigi.",
        "Memiliki struktur mikroskopis bernama tubulus dentin yang berisi cairan dan berhubungan langsung dengan ujung saraf di dalam pulpa.",
        "Jika email luar menipis atau gusi turun, tubulus ini akan terbuka terhadap rangsangan panas, dingin, atau asam, menyebabkan rasa ngilu (gigi sensitif)."
      ],
      issues: [
        {
          name: "Hipersensitivitas Dentin (Gigi Ngilu)",
          desc: "Rasa ngilu tajam tiba-tiba saat minum es atau minuman panas akibat tubulus dentin yang terbuka."
        },
        {
          name: "Karies Dentin",
          desc: "Penyebaran lubang yang lebih cepat dibanding pada email karena struktur dentin yang lebih lunak dan berpori."
        }
      ],
      careTips: [
        "Gunakan sikat gigi berbulu ekstra lembut (ultra-soft) dan jangan menyikat gigi terlalu keras.",
        "Gunakan pasta gigi khusus gigi sensitif yang mengandung zat penutup tubulus dentin (seperti potassium nitrate atau novamin)."
      ],
      speechText: "Dentin berada di bawah email dan memiliki ribuan saluran kecil ke saraf. Ketika dentin terbuka, gigi terasa ngilu saat terkena makanan dingin atau panas. Gunakan sikat gigi lembut untuk melindunginya."
    },
    pulp: {
      id: "pulp",
      name: "Pulpa & Jaringan Saraf",
      latinName: "Pulpa Dentis",
      category: "Inti Vital Gigi",
      color: "#e84a5f",
      summary: "Ruang terdalam gigi yang berisi jaringan pembuluh darah, pembuluh limfa, dan serabut saraf hidup.",
      details: [
        "Pulpa adalah 'jantung' dari gigi; memberikan nutrisi dan kelembapan agar struktur gigi tetap kuat dan lentur.",
        "Saraf di dalam pulpa mengirimkan sinyal rasa sakit ke otak sebagai tanda alarm bahaya ketika ada infeksi atau trauma benturan.",
        "Saluran pulpa memanjang dari mahkota hingga ujung akar gigi (foramen apical) tempat saraf terhubung dengan sistem saraf pusat."
      ],
      issues: [
        {
          name: "Pulpitis Akut",
          desc: "Peradangan saraf akibat karies dalam yang mencapai pulpa, menimbulkan rasa sakit berdenyut hebat yang sering kambuh di malam hari."
        },
        {
          name: "Nekrosis Pulpa (Kematian Saraf)",
          desc: "Saraf gigi mati akibat infeksi parah yang tidak diobati, dapat memicu abses atau nanah di ujung akar."
        }
      ],
      careTips: [
        "Segera tambal gigi saat lubang masih kecil sebelum mencapai lapisan pulpa.",
        "Jika pulpa sudah terinfeksi parah, gigi memerlukan Perawatan Saluran Akar (Root Canal Treatment) untuk menyelamatkannya dari pencabutan."
      ],
      speechText: "Pulpa adalah pusat kehidupan gigi yang berisi pembuluh darah dan saraf. Infeksi yang mencapai pulpa akan menyebabkan nyeri berdenyut parah. Jangan tunggu sakit untuk menambal gigi berlubang."
    },
    root: {
      id: "root",
      name: "Akar Gigi & Sementum",
      latinName: "Radix Dentis",
      category: "Struktur Fondasi",
      color: "#d4b895",
      summary: "Bagian gigi yang tertanam kokoh di dalam tulang rahang, dilapisi oleh sementum dan diikat ligamen periodontal.",
      details: [
        "Akar mencakup sekitar dua pertiga dari total panjang gigi, memberikan fondasi kuat saat mengunyah.",
        "Permukaan akar dilapisi sementum, jaringan khusus mirip tulang yang mengikat serat-serat ligamen periodontal ke tulang rahang.",
        "Di ujung akar terdapat lubang kecil (foramen apical) tempat masuknya pembuluh darah dan saraf nutrisi."
      ],
      issues: [
        {
          name: "Abses Periapikal",
          desc: "Kantong nanah di ujung akar akibat infeksi bakteri dari pulpa yang menyebar ke jaringan sekitar tulang rahang."
        },
        {
          name: "Karies Akar",
          desc: "Lubang yang terbentuk di permukaan akar ketika gusi menyusut; sementum jauh lebih mudah keropos dibanding email."
        }
      ],
      careTips: [
        "Jaga kesehatan gusi agar tidak menyusut dan mengekspos akar gigi.",
        "Rutin periksa ke dokter gigi minimal 6 bulan sekali untuk rontgen evaluasi kondisi akar."
      ],
      speechText: "Akar gigi tertanam kokoh di tulang rahang, menyusun dua pertiga panjang gigi. Di ujung akar terdapat jalur nutrisi dan saraf. Jaga gusi tetap sehat agar akar gigi tetap terlindungi."
    },
    gum: {
      id: "gum",
      name: "Gusi (Gingiva)",
      latinName: "Gingiva",
      category: "Jaringan Penyangga",
      color: "#e57373",
      summary: "Jaringan mukosa merah muda kenyal yang membungkus tulang rahang dan mencengkeram leher setiap gigi dengan erat.",
      details: [
        "Gusi sehat memiliki ciri berwarna merah muda (coral pink), kenyal, tidak bengkak, dan tidak mudah berdarah saat disikat.",
        "Berfungsi sebagai segel biologis yang mencegah bakteri dan sisa makanan masuk ke dalam jaringan periodontal dan tulang pendukung gigi.",
        "Gusi memiliki celah kecil (sulcus) sedalam 1-3 mm yang perlu dibersihkan secara rutin dengan dental flossing."
      ],
      issues: [
        {
          name: "Gingivitis (Radang Gusi)",
          desc: "Gusi merah membengkak dan mudah berdarah saat sikat gigi akibat penumpukan plak dan karang gigi."
        },
        {
          name: "Periodontitis",
          desc: "Infeksi gusi parah yang merusak serat ligamen, menyebabkan gigi goyang dan copot sendiri."
        }
      ],
      careTips: [
        "Sikat gigi dengan teknik memutar miring 45 derajat di perbatasan gusi dan gigi.",
        "Lakukan flossing (benang gigi) setiap hari untuk membersihkan plak di sela gusi.",
        "Lakukan pembersihan karang gigi (scaling) di dokter gigi setiap 6 bulan."
      ],
      speechText: "Gusi sehat berwarna merah muda dan tidak berdarah saat disikat. Plak yang menumpuk bisa memicu radang gusi dan merusak tulang penyangga gigi hingga gigi goyang. Lakukan pembersihan karang gigi berkala."
    },
    bone: {
      id: "bone",
      name: "Tulang Alveolar (Rahang)",
      latinName: "Processus Alveolaris",
      category: "Jaringan Penyangga",
      color: "#ede7f6",
      summary: "Bagian tulang rahang yang membentuk soket kantung (alveolus) tempat akar gigi berlabuh dan berdiri tegak.",
      details: [
        "Tulang alveolar merespons tekanan kunyah normal dengan terus memperbarui sel-sel tulangnya.",
        "Jika gigi dicabut dan dibiarkan kosong, tulang alveolar di area tersebut akan mengalami resorpsi (menyusut/kempes) seiring waktu.",
        "Penyakit gusi parah (periodontitis) adalah penyebab utama hilangnya tulang alveolar ini pada orang dewasa.",
        "Di dalam tulang rahang bawah terdapat kanalis mandibula, yaitu saluran tempat saraf dan pembuluh darah utama rahang bawah (garis kuning di bawah akar pada model penampang 3D)."
      ],
      issues: [
        {
          name: "Resorpsi Tulang Alveolar",
          desc: "Penyusutan volume tulang rahang akibat infeksi bakteri periodontitis atau akibat gigi tanggal yang tidak diganti gigi tiruan/implan."
        }
      ],
      careTips: [
        "Hindari merokok karena nikotin mempercepat pengeroposan tulang penyangga gigi.",
        "Penuhi asupan kalsium, vitamin D, dan fosfor yang cukup untuk kepadatan tulang."
      ],
      speechText: "Tulang rahang memegang akar gigi dengan kokoh. Infeksi gusi yang parah dapat mengikis tulang ini dan menyebabkan gigi tanggal. Jaga pola makan bergizi dan hindari merokok."
    }
  },

  // Panduan 2 Menit Menyikat Gigi (4 Kuadran + Lidah)
  brushingGuide: [
    {
      step: 1,
      title: "Kuadran Kanan Atas",
      timeSec: 30,
      angle: "Sudut 45°",
      instruction: "Arahkan bulu sikat 45 derajat ke batas gusi dan gigi. Lakukan gerakan memutar lembut dari arah gusi ke ujung gigi, lalu bersihkan permukaan kunyah dengan gerakan maju-mundur."
    },
    {
      step: 2,
      title: "Kuadran Kiri Atas",
      timeSec: 30,
      angle: "Sudut 45°",
      instruction: "Lanjutkan ke sisi kiri atas. Bersihkan permukaan luar (dekat pipi), permukaan dalam (dekat langit-langit), dan permukaan kunyah gigi geraham."
    },
    {
      step: 3,
      title: "Kuadran Kiri Bawah",
      timeSec: 30,
      angle: "Sudut 45°",
      instruction: "Beralih ke sisi kiri bawah. Sikat dari arah gusi bawah naik ke mahkota gigi. Jangan menekan terlalu keras agar tidak melukai leher gigi."
    },
    {
      step: 4,
      title: "Kuadran Kanan Bawah & Lidah",
      timeSec: 30,
      angle: "Gerakan Sapuan",
      instruction: "Bersihkan sisi kanan bawah dengan saksama. Akhiri dengan menyikat lembut permukaan lidah dari belakang ke depan untuk membuang bakteri penyebab bau mulut."
    }
  ],

  // Mitos vs Fakta Populer di Masyarakat
  mythsAndFacts: [
    {
      id: 1,
      myth: "Menyikat gigi semakin keras dengan bulu sikat kaku akan membuat gigi lebih bersih dan putih.",
      isMyth: true,
      fact: "FAKTA: Salah besar. Menyikat terlalu keras justru mengikis lapisan email gigi (abrasi) dan membuat gusi melorot/turun. Akibatnya dentin terbuka, gigi menjadi sangat ngilu, dan terlihat lebih kuning.",
      explanation: "Gunakan sikat gigi berbulu halus (soft/ultra-soft) dengan tekanan ringan namun gerakan yang benar dan teliti."
    },
    {
      id: 2,
      myth: "Gigi berlubang pada anak (gigi susu) tidak perlu ditambal karena nantinya akan diganti gigi permanen.",
      isMyth: true,
      fact: "FAKTA: Gigi susu yang rusak harus tetap dirawat. Gigi susu berfungsi sebagai penunjuk jalan tumbuhnya gigi permanen dan penting untuk proses mengunyah serta perkembangan bicara.",
      explanation: "Jika gigi susu tanggal terlalu dini karena rusak parah, ruang untuk gigi permanen bisa menyempit dan menyebabkan gigi dewasa tumbuh berantakan (maloklusi)."
    },
    {
      id: 3,
      myth: "Obat kumur (mouthwash) dapat menggantikan kebiasaan menyikat gigi dan flossing.",
      isMyth: true,
      fact: "FAKTA: Obat kumur hanya bersifat pelengkap. Obat kumur TIDAK BISA merontokkan plak dan lapisan biofilm bakteri yang menempel erat pada permukaan gigi.",
      explanation: "Plak hanya bisa dihilangkan secara mekanis melalui gesekan bulu sikat gigi dan benang gigi (dental floss)."
    },
    {
      id: 4,
      myth: "Mencabut gigi bagian atas bisa mempengaruhi saraf mata atau menyebabkan kebutaan.",
      isMyth: true,
      fact: "FAKTA: Ini adalah mitos medis yang tidak berdasar. Jalur saraf gigi dan saraf penglihatan mata (nervus optikus) memiliki percabangan anatomis yang berbeda.",
      explanation: "Pencabutan gigi oleh dokter gigi dilakukan dengan prosedur terstandar dan aman, tanpa ada risiko merusak fungsi penglihatan mata."
    },
    {
      id: 5,
      myth: "Flossing (benang gigi) bisa membuat sela-sela gigi renggang.",
      isMyth: true,
      fact: "FAKTA: Benang gigi sangat tipis dan dirancang fleksibel sehingga tidak akan merenggangkan gigi yang sehat.",
      explanation: "Justru tidak melakukan flossing membuat sisa makanan membusuk di sela gigi, menyebabkan karang gigi menumpuk dan merusak gusi serta tulang penyangga."
    },
    {
      id: 6,
      myth: "Gusi berdarah saat sikat gigi adalah tanda kita harus berhenti menyikat bagian tersebut.",
      isMyth: true,
      fact: "FAKTA: Gusi berdarah justru pertanda adanya radang gusi (gingivitis) akibat plak kuman yang tertinggal di area perbatasan gusi.",
      explanation: "Tetap sikat area tersebut dengan lembut dan teratur. Dalam beberapa hari setelah plak bersih, gusi akan sembuh dan tidak berdarah lagi. Jika berlanjut, periksakan ke dokter gigi."
    },
    {
      id: 7,
      myth: "Menyikat gigi sebelum tidur malam jauh lebih krusial dibanding hanya menyikat di pagi hari.",
      isMyth: false,
      fact: "FAKTA: Benar! Saat tidur, produksi air liur (saliva) yang berfungsi menetralkan asam menurun drastis sehingga bakteri lebih cepat merusak email bila sisa makanan dibiarkan semalaman.",
      explanation: "Biasakan selalu menyikat gigi 2 kali sehari: pagi setelah sarapan dan malam tepat sebelum tidur."
    },
    {
      id: 8,
      myth: "Pasta gigi berfluoride membantu mencegah karies dengan memperkuat dan meremineralisasi lapisan email.",
      isMyth: false,
      fact: "FAKTA: Benar! Ion fluoride berikatan dengan mineral email membentuk fluorapatit yang jauh lebih tahan terhadap serangan asam bakteri.",
      explanation: "Gunakan pasta gigi berfluoride secukupnya (seukuran biji jagung untuk dewasa) setiap kali menyikat gigi."
    },
    {
      id: 9,
      myth: "Gigi yang terinfeksi hingga pulpa dan berujung abses masih bisa diselamatkan tanpa harus langsung dicabut.",
      isMyth: false,
      fact: "FAKTA: Benar! Selama struktur akar dan tulang penyangga masih memadai, Perawatan Saluran Akar (Root Canal Treatment) dapat membersihkan infeksi dan mempertahankan gigi asli.",
      explanation: "Cabut gigi umumnya menjadi pilihan terakhir apabila mahkota/akar sudah hancur parah dan tidak dapat direstorasi lagi."
    },
    {
      id: 10,
      myth: "Berkumur dengan air putih setelah mengonsumsi makanan atau minuman manis/asam membantu menurunkan risiko pengikisan email.",
      isMyth: false,
      fact: "FAKTA: Benar! Air putih membantu membilas sisa gula dan menetralkan pH rongga mulut sementara waktu.",
      explanation: "Setelah makan atau minum asam, berkumurlah dengan air putih dan tunggu sekitar 30 menit sebelum menyikat gigi agar email tidak terabrasi."
    }
  ],

  // Simulasi Kebiasaan yang Memengaruhi Kesehatan Gigi
  habitsConfig: {
    habits: [
      {
        id: "brush_2x",
        label: "Sikat Gigi 2x Sehari (Pagi & Malam)",
        desc: "Menyikat dengan pasta gigi berfluoride saat pagi setelah sarapan dan sebelum tidur membersihkan plak sebelum asam merusak email.",
        defaultActive: true,
        scoreDelta: 25,
        plaqueDelta: -0.35,
        gumInflamDelta: -0.25,
        isPositive: true
      },
      {
        id: "flossing",
        label: "Rutin Flossing Sela Gigi",
        desc: "Membersihkan sisa makanan dan biofilm bakteri di sela gigi yang tidak terjangkau bulu sikat.",
        defaultActive: false,
        scoreDelta: 15,
        plaqueDelta: -0.2,
        gumInflamDelta: -0.3,
        isPositive: true
      },
      {
        id: "dental_checkup",
        label: "Kontrol & Scaling Tiap 6 Bulan",
        desc: "Mendeteksi karies dini dan membersihkan karang gigi sebelum memicu radang gusi.",
        defaultActive: false,
        scoreDelta: 15,
        plaqueDelta: -0.15,
        gumInflamDelta: -0.2,
        isPositive: true
      },
      {
        id: "sweet_soda",
        label: "Sering Konsumsi Manis & Soda",
        desc: "Gula dan asam memicu demineralisasi email cepat oleh bakteri Streptococcus mutans.",
        defaultActive: true,
        scoreDelta: -25,
        plaqueDelta: 0.45,
        enamelWearDelta: 0.35,
        isPositive: false
      },
      {
        id: "hard_brush",
        label: "Menyikat Terlalu Keras / Bulu Kasar",
        desc: "Tekanan berlebih mengikis email leher gigi (abrasi) dan membuat gusi turun (resesi).",
        defaultActive: false,
        scoreDelta: -15,
        enamelWearDelta: 0.45,
        gumInflamDelta: 0.25,
        isPositive: false
      },
      {
        id: "smoking_ice",
        label: "Merokok / Mengunyah Es Batu",
        desc: "Nikotin mengganggu aliran darah gusi dan mempercepat pengeroposan tulang; es batu berisiko meretakkan email.",
        defaultActive: false,
        scoreDelta: -20,
        enamelWearDelta: 0.25,
        gumInflamDelta: 0.4,
        isPositive: false
      }
    ]
  },

  // Cek Keluhan Edukatif (Bukan Pengganti Pemeriksaan Dokter Gigi)
  symptomChecker: {
    disclaimer: "Fitur Cek Keluhan ini hanya bersifat edukasi dan tidak menggantikan pemeriksaan langsung oleh dokter gigi.",
    symptoms: [
      {
        id: "spot_dark",
        label: "Ada bercak putih kapur atau noda cokelat/hitam di permukaan gigi (tanpa nyeri)",
        category: "Permukaan Gigi"
      },
      {
        id: "sensitive_cold",
        label: "Ngilu tajam singkat saat minum dingin, panas, atau makan manis",
        category: "Sensitivitas"
      },
      {
        id: "pain_chew",
        label: "Terasa ngilu atau nyut-nyutan saat menggigit atau mengunyah makanan",
        category: "Fungsi Kunyah"
      },
      {
        id: "throbbing_night",
        label: "Nyeri berdenyut hebat secara spontan (terutama memburuk di malam hari)",
        category: "Nyeri Saraf"
      },
      {
        id: "gum_bleed",
        label: "Gusi berwarna merah tua, bengkak, atau mudah berdarah saat sikat gigi",
        category: "Gusi"
      },
      {
        id: "swelling_pus",
        label: "Ada benjolan bernanah di gusi sekitar ujung akar / pipi ikut bengkak",
        category: "Infeksi Lanjut"
      },
      {
        id: "severe_loose",
        label: "Mahkota gigi hancur luas tinggal sisa akar atau gigi terasa sangat goyang",
        category: "Kerusakan Berat"
      }
    ],
    conditions: {
      healthy: {
        badge: "Kondisi Baik",
        severity: 0,
        title: "Belum Terdeteksi Keluhan Spesifik",
        summary: "Pilih satu atau beberapa keluhan yang Anda rasakan di atas untuk melihat gambaran kondisi gigi secara edukatif.",
        recommendation: "Pertahankan menyikat gigi 2x sehari dengan pasta berfluoride, flossing, serta kontrol rutin setiap 6 bulan.",
        cariesStage: 0,
        gumInflamed: false,
        severeDecay: false,
        suggestedTreatment: null
      },
      enamel_caries: {
        badge: "Indikasi Awal • Stadium 1",
        severity: 1,
        title: "Kemungkinan Karies Email / Demineralisasi Dini",
        summary: "Bercak putih kapur atau cokelat tanpa rasa sakit menandakan asam plak mulai melarutkan mineral email gigi bagian luar.",
        recommendation: "Perlu pemeriksaan dokter gigi untuk aplikasi Fluoride topikal atau penambalan mikro sebelum lubang menembus dentin.",
        cariesStage: 1,
        gumInflamed: false,
        severeDecay: false,
        suggestedTreatment: "filling"
      },
      dentin_caries: {
        badge: "Perlu Perawatan • Stadium 2",
        severity: 2,
        title: "Kemungkinan Karies Dentin (Lubang Sedang)",
        summary: "Ngilu tajam terhadap dingin/manis atau saat mengunyah menunjukkan lubang telah menembus email dan membuka tubulus dentin yang sensitif.",
        recommendation: "Segera jadwalkan Tambal Gigi di dokter gigi untuk menutup kavitas sebelum bakteri mencapai ruang saraf pulpa.",
        cariesStage: 2,
        gumInflamed: false,
        severeDecay: false,
        suggestedTreatment: "filling"
      },
      pulpitis_abscess: {
        badge: "Prioritas Tinggi • Stadium 3",
        severity: 3,
        title: "Kemungkinan Pulpitis Akut / Abses Periapikal",
        summary: "Nyeri berdenyut spontan (terutama malam hari) atau pembengkakan bernanah menandakan infeksi telah mencapai jaringan saraf pulpa dan ujung akar.",
        recommendation: "Segera periksa ke dokter gigi. Jika struktur gigi masih bisa dipertahankan, diperlukan Perawatan Saluran Akar (Root Canal Treatment).",
        cariesStage: 3,
        gumInflamed: true,
        severeDecay: false,
        suggestedTreatment: "root_canal"
      },
      gingivitis: {
        badge: "Masalah Gusi • Gingivitis",
        severity: 2,
        title: "Kemungkinan Radang Gusi (Gingivitis)",
        summary: "Gusi merah, bengkak, dan mudah berdarah dipicu oleh penumpukan plak serta karang gigi di perbatasan leher gusi.",
        recommendation: "Lakukan pembersihan karang gigi (scaling) di dokter gigi, sikat lembut sudut 45°, dan rutin lakukan flossing.",
        cariesStage: 0,
        gumInflamed: true,
        severeDecay: false,
        suggestedTreatment: null
      },
      extraction_indicated: {
        badge: "Kerusakan Berat • Evaluasi Ekstraksi",
        severity: 3,
        title: "Kemungkinan Kerusakan Mahkota Parah / Sisa Akar",
        summary: "Mahkota gigi yang sudah hancur luas tinggal sisa akar atau kegoyangan berat umumnya disertai kerusakan penyangga yang tidak memungkinkan penambalan biasa.",
        recommendation: "Konsultasikan ke dokter gigi untuk evaluasi rontgen; bila tidak dapat dipertahankan dengan saluran akar, perlu tindakan Cabut Gigi (Ekstraksi) dan rencana gigi tiruan.",
        cariesStage: 3,
        gumInflamed: true,
        severeDecay: true,
        suggestedTreatment: "extraction"
      }
    }
  },

  // Perjalanan Perawatan Gigi 3D (Tambal Gigi, Perawatan Saluran Akar, Cabut Gigi)
  treatmentJourneys: {
    filling: {
      id: "filling",
      name: "Tambal Gigi",
      subtitle: "Restorasi Resin Komposit (Karies Email & Dentin)",
      badge: "Prosedur Konservatif • 1 Kunjungan",
      indication: "Digunakan untuk karies stadium 1 (email) hingga stadium 2 (dentin) sebelum infeksi mencapai saraf pulpa.",
      steps: [
        {
          title: "1. Pemeriksaan & Anestesi Lokal",
          desc: "Dokter gigi mengevaluasi kedalaman lubang pada lapisan email/dentin. Jika lubang cukup dalam, diberikan anestesi lokal agar pasien nyaman dan bebas ngilu.",
          note: "Area karies gelap terlihat jelas pada penampang mahkota gigi."
        },
        {
          title: "2. Pembersihan Jaringan Karies",
          desc: "Jaringan gigi yang telah berlubang dan terinfeksi bakteri dibersihkan secara menyeluruh hingga tersisa dinding dentin dan email yang sehat dan bersih.",
          note: "Kavitas dibentuk rapi agar bahan tambalan dapat melekat kuat."
        },
        {
          title: "3. Aplikasi Bonding & Tambalan Komposit",
          desc: "Cavitas diberi cairan etsa dan perekat (bonding), lalu diisi selapis demi selapis dengan resin komposit yang warnanya disesuaikan dengan warna gigi asli.",
          note: "Bahan komposit mengisi kembali bentuk anatomi mahkota gigi."
        },
        {
          title: "4. Penyinaran Light-Cure & Pemolesan",
          desc: "Tambalan disinari lampu biru khusus (LED curing light) agar mengeras sempurna dalam hitungan detik, lalu dipoles halus agar nyaman saat mengunyah.",
          note: "Mahkota gigi kembali utuh, kuat, dan terlindung dari bakteri."
        }
      ]
    },
    root_canal: {
      id: "root_canal",
      name: "Perawatan Saluran Akar",
      subtitle: "Root Canal Treatment (Infeksi Pulpa & Abses)",
      badge: "Penyelamatan Gigi • 1–3 Kunjungan",
      indication: "Dilakukan saat karies telah menembus pulpa (stadium 3 / pulpitis / abses) namun struktur akar dan tulang masih kuat dipertahankan.",
      steps: [
        {
          title: "1. Pembukaan Akses Mahkota",
          desc: "Setelah anestesi lokal bekerja, dokter membuka jalan masuk dari bagian atas mahkota menuju ruang pulpa dan membersihkan jaringan saraf yang meradang atau mati.",
          note: "Akses terbuka langsung menuju ruang pulpa dan saluran akar."
        },
        {
          title: "2. Pembersihan & Pembentukan Saluran Akar",
          desc: "Menggunakan instrumen halus (file endodontik) dan cairan sterilisasi, seluruh bakteri di sepanjang saluran akar dibersihkan hingga ujung apeks.",
          note: "Jarum file membersihkan saluran akar sehingga infeksi dan abses mereda."
        },
        {
          title: "3. Pengisian Saluran Akar (Gutta-Percha)",
          desc: "Saluran akar yang sudah steril dan kering diisi rapat dengan bahan biokompatibel bernama Gutta-Percha serta semen saluran akar untuk mencegah infeksi ulang.",
          note: "Ruang saluran akar tertutup rapat dan jaringan ujung akar mulai pulih."
        },
        {
          title: "4. Restorasi Tambalan Permanen / Mahkota",
          desc: "Bagian atas mahkota ditutup permanen dengan tambalan kuat yang menyerupai gigi asli sehingga gigi tidak rapuh dan kembali berfungsi normal.",
          note: "Gigi asli berhasil dipertahankan tanpa perlu dicabut."
        }
      ]
    },
    extraction: {
      id: "extraction",
      name: "Cabut Gigi",
      subtitle: "Ekstraksi Gigi (Kerusakan Berat / Sisa Akar)",
      badge: "Tindakan Bedah Ringan • Pilihan Terakhir",
      indication: "Dilakukan bila mahkota hancur parah, tinggal sisa akar yang terinfeksi berat, atau tulang penyangga rusak parah sehingga gigi tidak dapat diselamatkan.",
      steps: [
        {
          title: "1. Evaluasi Klinis & Anestesi Lokal",
          desc: "Dokter menilai kondisi gigi, akar, serta tulang rahang (sering dibantu foto rontgen), lalu memberikan anestesi lokal hingga area gusi dan saraf benar-benar mati rasa.",
          note: "Gigi mengalami kerusakan berat pada mahkota dan jaringan sekitar."
        },
        {
          title: "2. Pelonggaran Ligamen Periodontal",
          desc: "Dengan alat elevator (bein), dokter secara perlahan melonggarkan serat ligamen yang mengikat akar gigi ke dalam kantung tulang alveolar.",
          note: "Gigi mulai longgar secara bertahap tanpa merusak tulang di sekitarnya."
        },
        {
          title: "3. Pengangkatan Gigi dari Soket Rahang",
          desc: "Gigi dijepit dengan tang ekstraksi khusus lalu diangkat perlahan keluar dari soket tulang rahang hingga seluruh akar terlepas utuh.",
          note: "Soket tulang alveolar kosong dan dibersihkan dari sisa jaringan infeksi."
        },
        {
          title: "4. Penekanan Kasa Steril & Penyembuhan",
          desc: "Pasien menggigit kasa steril selama 30–45 menit untuk membentuk bekuan darah pelindung. Setelah sembuh, area kosong dianjurkan diganti gigi tiruan/implan agar gigi sebelahnya tidak bergeser.",
          note: "Gunakan sikat lembut di area sekitar luka dan hindari berkumur terlalu keras di hari pertama."
        }
      ]
    }
  },

  // Tahapan Perkembangan Karies Gigi (Simulasi Interaktif 3D)
  cariesStages: [
    {
      stage: 0,
      badge: "Kondisi Optimal",
      title: "Gigi Sehat & Utuh",
      symptom: "Tidak ada rasa ngilu atau nyeri",
      desc: "Lapisan email tampak putih berkilau dan padat, melindungi dentin serta ruang saraf pulpa dari bakteri maupun perubahan suhu.",
      action: "Pertahankan menyikat gigi 2x sehari dengan pasta gigi berfluoride dan lakukan flossing."
    },
    {
      stage: 1,
      badge: "Stadium 1 • Karies Email",
      title: "Demineralisasi & Karies Dangkal (Email)",
      symptom: "Belum terasa ngilu (tanpa gejala nyeri)",
      desc: "Asam dari plak bakteri mulai melarutkan mineral hidroksiapatit di celah kunyah email hingga muncul bercak cokelat/kehitaman dangkal.",
      action: "Masih bisa dihambat dengan aplikasi Fluoride topikal atau penambalan mikro di dokter gigi."
    },
    {
      stage: 2,
      badge: "Stadium 2 • Karies Dentin",
      title: "Karies Menembus Lapisan Dentin",
      symptom: "Terasa ngilu saat makan/minum dingin, panas, atau manis",
      desc: "Lubang telah menembus email dan menyebar cepat di lapisan dentin yang lebih lunak, membuka saluran mikroskopis (tubulus dentin) menuju saraf.",
      action: "Wajib segera ditambal di dokter gigi sebelum bakteri menginfeksi ruang dentin."
    },
    {
      stage: 3,
      badge: "Stadium 3 • Pulpitis & Abses",
      title: "Infeksi Pulpa & Abses Periapikal",
      symptom: "Nyeri berdenyut hebat spontan (terutama malam hari) & gusi bengkak",
      desc: "Bakteri telah menginfeksi pembuluh darah dan saraf di ruang pulpa hingga menyebar ke ujung saluran akar, membentuk kantong nanah (abses) di tulang rahang.",
      action: "Memerlukan Perawatan Saluran Akar (Root Canal Treatment) untuk membersihkan infeksi dan menyelamatkan gigi."
    }
  ],

  // Bank Soal Kuis Interaktif 3D: 10 Pertanyaan Spesifik untuk Masing-Masing Jenis Gigi (Total 40 Soal)
  // Saat kuis dimulai, sistem akan mengacak dan mengambil 6 soal dari jenis gigi yang sedang dipilih.
  quizQuestionsByToothType: {
    // =========================================================================
    // 1. GIGI SERI (INCISOR) - 10 PERTANYAAN
    // =========================================================================
    incisor: [
      {
        targetPart: "enamel",
        question: "Pada Gigi Seri, bagian tepi tajam menyerupai pahat (incisal edge) yang berfungsi memotong makanan saat gigitan pertama dilapisi oleh jaringan terkeras bernama apa?",
        hint: "Klik lapisan mahkota terluar yang tampak putih berkilau di bagian atas.",
        explanation: "Tepat sekali! Email Gigi Seri membentuk tepi pemotong (incisal edge) yang sangat keras dengan 96% mineral hidroksiapatit."
      },
      {
        targetPart: "enamel",
        question: "Karena terletak paling depan saat tersenyum dan sering terpapar minuman manis atau asam secara langsung, lapisan terluar Gigi Seri manakah yang paling rentan mengalami erosi asam?",
        hint: "Pilih lapisan pelindung paling luar pada mahkota Gigi Seri.",
        explanation: "Benar! Email Gigi Seri adalah pelindung terluar yang menentukan warna putih estetika senyuman namun tidak bisa tumbuh kembali jika terkikis asam."
      },
      {
        targetPart: "dentin",
        question: "Ketika tepi Email Gigi Seri aus akibat kebiasaan menggigit benda keras (seperti es batu atau kuku), lapisan kekuningan manakah di bawahnya yang terbuka dan memicu rasa ngilu?",
        hint: "Klik lapisan tengah berwarna kuning/krem di bawah email pada penampang melintang.",
        explanation: "Tepat! Dentin berada tepat di bawah email dan memiliki ribuan tubulus mikroskopis yang menghantarkan rasa ngilu ke saraf."
      },
      {
        targetPart: "dentin",
        question: "Lapisan manakah yang menyusun sebagian besar volume tubuh Gigi Seri dari bawah mahkota hingga ke sepanjang dinding saluran akar tunggalnya?",
        hint: "Perhatikan lapisan berwarna kekuningan yang mengelilingi rongga merah di tengah gigi.",
        explanation: "Benar! Dentin adalah jaringan penyusun terbesar gigi yang memberikan kekuatan sekaligus kelenturan saat Gigi Seri memotong makanan."
      },
      {
        targetPart: "pulp",
        question: "Gigi Seri sering mengalami benturan (trauma) saat seseorang terjatuh. Jika benturan memutus pembuluh darah di ruang terdalam gigi hingga gigi berubah warna menjadi keabu-abuan, bagian manakah yang mengalami kematian jaringan (nekrosis)?",
        hint: "Klik bagian inti terdalam berwarna merah yang berisi pembuluh darah dan saraf.",
        explanation: "Luar biasa! Pulpa & Saluran Akar berisi pembuluh darah dan saraf vital; trauma benturan pada Gigi Seri depan dapat menyebabkan nekrosis pulpa."
      },
      {
        targetPart: "pulp",
        question: "Pada Gigi Seri yang hanya memiliki satu saluran tengah dari mahkota hingga ujung akar, bagian manakah yang mengirimkan sinyal nyeri berdenyut hebat ketika karies depan sudah terlalu dalam?",
        hint: "Pilih jaringan merah di bagian tengah penampang Gigi Seri.",
        explanation: "Tepat! Jaringan saraf di dalam Pulpa berfungsi sebagai sistem alarm rasa sakit ketika infeksi bakteri menembus ruang vital gigi."
      },
      {
        targetPart: "gum",
        question: "Pada area gigi depan (Gigi Seri), menyikat gigi terlalu keras secara horizontal sering menyebabkan jaringan merah muda ini turun (resesi) sehingga gigi tampak memanjang. Bagian apakah itu?",
        hint: "Klik jaringan lunak berwarna merah muda (coral pink) di leher Gigi Seri.",
        explanation: "Benar! Gusi (Gingiva) yang menyusut di sekitar Gigi Seri depan tidak hanya mengganggu estetika senyum tetapi juga membuat leher gigi ngilu."
      },
      {
        targetPart: "gum",
        question: "Jaringan mukosa manakah yang membentuk lengkungan estetis di leher Gigi Seri serta menjadi segel biologis agar bakteri plak tidak merusak tulang penyangga gigi depan?",
        hint: "Perhatikan jaringan merah muda yang memeluk leher mahkota gigi.",
        explanation: "Tepat sekali! Gusi sehat berwarna merah muda pucat, kenyal, dan tidak mudah berdarah saat disikat."
      },
      {
        targetPart: "root",
        question: "Berbeda dengan geraham besar, Gigi Seri hanya ditopang oleh satu struktur fondasi tunggal berbentuk kerucut lurus yang tertanam di rahang. Bagian manakah itu?",
        hint: "Klik bagian bawah gigi yang memanjang tunggal di bawah gusi.",
        explanation: "Benar! Gigi Seri memiliki 1 Akar Gigi tunggal berlapis sementum yang tertanam di dalam soket rahang."
      },
      {
        targetPart: "bone",
        question: "Pada bagian depan rahang, dinding kantung tulang penyangga Gigi Seri cenderung tipis sehingga mudah menyusut jika terjadi infeksi gusi parah (periodontitis). Struktur tulang manakah yang dimaksud?",
        hint: "Pilih struktur tulang paling bawah yang membentuk soket tempat akar Gigi Seri tertanam.",
        explanation: "Sempurna! Tulang Alveolar Rahang membentuk soket alveolus yang menahan akar tunggal Gigi Seri agar tidak goyang."
      }
    ],

    // =========================================================================
    // 2. GIGI TARING (CANINE) - 10 PERTANYAAN
    // =========================================================================
    canine: [
      {
        targetPart: "enamel",
        question: "Gigi Taring memiliki 1 puncak mahkota runcing (cusp) yang sangat tebal dan kuat untuk mencabik makanan berserat. Lapisan terluar manakah yang membentuk ujung runcing tersebut?",
        hint: "Klik lapisan mahkota terluar berwarna putih di puncak Gigi Taring.",
        explanation: "Tepat! Email Gigi pada puncak Gigi Taring sangat tebal untuk menahan gaya gesek dan cabik yang besar."
      },
      {
        targetPart: "enamel",
        question: "Saat rahang bergerak ke kiri dan ke kanan (Canine Guidance), puncak luar Gigi Taring saling bergesekan memandu gerakan rahang. Jaringan keras manakah yang menahan gesekan tersebut?",
        hint: "Pilih lapisan pelindung terluar pada mahkota Gigi Taring.",
        explanation: "Benar! Email Gigi Taring melindungi mahkota dari keausan saat memandu pergerakan artikulasi rahang."
      },
      {
        targetPart: "dentin",
        question: "Pada orang yang memiliki kebiasaan menggemeretakkan gigi saat tidur (bruxism), ujung runcing Gigi Taring sering rata hingga menampakkan lapisan kekuningan di bawah email. Lapisan apakah itu?",
        hint: "Klik lapisan berwarna kuning/krem di bawah lapisan email.",
        explanation: "Tepat sekali! Ketika email puncak taring aus akibat bruxism, lapisan Dentin yang berwarna kekuningan di bawahnya akan terekspos."
      },
      {
        targetPart: "dentin",
        question: "Di leher Gigi Taring yang terletak di sudut lengkung rahang, sering terjadi cekungan abrasi akibat tekanan sikat gigi yang terlalu kuat hingga membuka tubulus mikroskopis pemicu ngilu. Jaringan manakah yang terkikis itu?",
        hint: "Pilih lapisan tengah berwarna kekuningan yang membentang dari mahkota ke akar.",
        explanation: "Benar! Terbukanya tubulus pada lapisan Dentin di leher Gigi Taring menyebabkan hipersensitivitas dentin (gigi ngilu tajam)."
      },
      {
        targetPart: "pulp",
        question: "Di dalam Gigi Taring terdapat rongga kehidupan yang memanjang mengikuti bentuk mahkota runcing hingga ke ujung akarnya yang sangat panjang. Bagian manakah yang berisi saraf dan pembuluh darah ini?",
        hint: "Klik bagian inti berwarna merah di tengah penampang Gigi Taring.",
        explanation: "Luar biasa! Pulpa & Saluran Akar Gigi Taring menyuplai nutrisi dan memiliki saluran akar tunggal yang panjang."
      },
      {
        targetPart: "pulp",
        question: "Ketika lubang karies di sela Gigi Taring tidak segera ditambal dan mencapai rongga saraf tengah, bagian manakah yang meradang dan memicu nyeri berdenyut hebat di sudut rahang?",
        hint: "Pilih ruang terdalam berwarna merah tempat serabut saraf berada.",
        explanation: "Tepat! Peradangan pada jaringan Pulpa (Pulpitis) menimbulkan nyeri spontan yang menjalar di sepanjang saraf rahang."
      },
      {
        targetPart: "gum",
        question: "Karena posisi Gigi Taring berada tepat di belokan sudut lengkung rahang (eminensia kanina), jaringan lunak pelindung leher gigi di area ini paling sering tersodok sikat gigi hingga turun. Jaringan apakah itu?",
        hint: "Klik jaringan berwarna merah muda yang mengelilingi leher Gigi Taring.",
        explanation: "Benar! Gusi (Gingiva) di sudut Gigi Taring sangat rentan mengalami resesi gusi jika disikat terlalu keras dengan bulu sikat kasar."
      },
      {
        targetPart: "gum",
        question: "Bagian manakah yang memiliki celah sulkus 1–3 mm di sekeliling leher Gigi Taring dan wajib dibersihkan dengan benang gigi (dental floss) agar tidak mengalami gingivitis?",
        hint: "Perhatikan jaringan mukosa merah muda di perbatasan mahkota dan akar.",
        explanation: "Tepat! Gusi (Gingiva) melindungi jaringan penyangga di bawahnya dari penumpukan plak bakteri."
      },
      {
        targetPart: "root",
        question: "Gigi Taring terkenal sebagai 'tiang pancang' sudut wajah karena memiliki struktur fondasi tunggal yang paling panjang di antara seluruh gigi manusia (hingga 1,7 kali tinggi mahkotanya). Bagian manakah itu?",
        hint: "Klik bagian akar tunggal panjang yang tertanam jauh ke dalam rahang.",
        explanation: "Benar sekali! Akar Gigi Taring yang ekstra panjang dan kokoh membuatnya menjadi gigi yang paling kuat bertahan di dalam rahang."
      },
      {
        targetPart: "bone",
        question: "Tonjolan sudut rahang (Canine Eminence) yang menopang akar panjang Gigi Taring dan menjaga bentuk kontur bibir serta wajah agar tidak tampak kempot dibentuk oleh struktur apa?",
        hint: "Pilih jaringan tulang penyangga di bagian bawah yang memeluk akar Gigi Taring.",
        explanation: "Sempurna! Tulang Alveolar Rahang di sekitar Gigi Taring sangat penting bagi kekuatan kunyah sekaligus penopang kontur wajah."
      }
    ],

    // =========================================================================
    // 3. GIGI GERAHAM KECIL (PREMOLAR) - 10 PERTANYAAN
    // =========================================================================
    premolar: [
      {
        targetPart: "enamel",
        question: "Gigi Premolar disebut juga 'Bicuspid' karena permukaan kunyahnya memiliki 2 puncak tonjolan untuk meremukkan makanan. Lapisan keras manakah yang membentuk kedua puncak tonjolan tersebut?",
        hint: "Klik lapisan mahkota terluar berwarna putih yang membentuk 2 puncak di bagian atas.",
        explanation: "Tepat! Email Gigi Premolar membentuk dua tonjolan puncak (bukal dan lingual) yang keras untuk menghancurkan makanan."
      },
      {
        targetPart: "enamel",
        question: "Di antara dua puncak tonjolan Gigi Premolar terdapat celah lekukan tengah yang sering menjadi tempat terselipnya sisa makanan manis. Lapisan pelindung manakah yang pertama kali diserang asam bakteri di celah tersebut?",
        hint: "Pilih lapisan putih paling luar pada mahkota Gigi Premolar.",
        explanation: "Benar! Email Gigi di celah lekukan kunyah Premolar harus rajin disikat agar tidak mengalami demineralisasi dan karies."
      },
      {
        targetPart: "dentin",
        question: "Ketika terjadi tekanan kunyah berlebih pada Gigi Premolar, sering muncul keretakan atau pengelupasan di leher gigi (abfraksi) yang menyingkap lapisan kekuningan berpori di bawah email. Lapisan apakah itu?",
        hint: "Klik lapisan berwarna kuning/krem di bawah lapisan email.",
        explanation: "Tepat sekali! Lapisan Dentin yang terbuka di area leher Gigi Premolar akan memicu rasa ngilu tajam saat terkena air dingin."
      },
      {
        targetPart: "dentin",
        question: "Setelah karies menembus celah sempit di antara dua puncak Email Premolar, lubang akan melebar jauh lebih cepat ketika mencapai lapisan tengah yang lebih lunak ini. Bagian manakah yang dimaksud?",
        hint: "Perhatikan lapisan tebal berwarna kekuningan di antara email dan ruang pulpa merah.",
        explanation: "Benar! Struktur Dentin lebih berpori dan memiliki kandungan mineral lebih rendah dibanding email, sehingga karies menyebar lebih cepat di sini."
      },
      {
        targetPart: "pulp",
        question: "Di bawah dua puncak mahkota Gigi Premolar, ruang kehidupan di bagian tengah gigi juga memiliki dua ujung tanduk saraf yang mengikuti bentuk kedua puncak tersebut. Bagian manakah itu?",
        hint: "Klik rongga berwarna merah di bagian tengah penampang Gigi Premolar.",
        explanation: "Luar biasa! Ruang Pulpa Gigi Premolar memiliki tanduk pulpa yang menjorok ke arah puncak tonjolan mahkotanya."
      },
      {
        targetPart: "pulp",
        question: "Ketika karies di sela antara Gigi Premolar pertama dan kedua tidak dibersihkan dengan dental floss hingga menginfeksi pembuluh darah dan saraf, bagian manakah yang harus dibersihkan melalui Perawatan Saluran Akar?",
        hint: "Pilih bagian inti merah yang memanjang dari tengah mahkota ke saluran akar.",
        explanation: "Tepat! Pulpa & Saluran Akar yang terinfeksi bakteri (pulpitis/nekrosis) memerlukan perawatan saluran akar agar gigi tidak perlu dicabut."
      },
      {
        targetPart: "gum",
        question: "Sela-sela di antara dua Gigi Premolar sangat rapat sehingga sisa serat daging sering menyangkut dan menekan jaringan lunak merah muda di bawahnya hingga bengkak dan berdarah. Bagian apakah itu?",
        hint: "Klik jaringan lunak berwarna merah muda di sekeliling leher gigi.",
        explanation: "Benar! Papila Gusi (Gingiva) di sela Gigi Premolar mudah meradang (gingivitis) jika sisa makanan yang terselip tidak dibersihkan dengan benang gigi."
      },
      {
        targetPart: "gum",
        question: "Jaringan manakah yang menyelimuti leher Gigi Premolar dengan erat dan harus disikat dengan kemiringan bulu sikat 45 derajat agar bebas dari timbunan karang gigi?",
        hint: "Pilih kerah jaringan berwarna merah muda di perbatasan mahkota dan akar.",
        explanation: "Tepat sekali! Gusi (Gingiva) yang sehat mencegah bakteri masuk ke celah periodontal Gigi Premolar."
      },
      {
        targetPart: "root",
        question: "Sebagai gigi transisi antara taring dan geraham besar, Gigi Premolar ditopang oleh struktur akar kokoh berlapis sementum yang tertanam di dalam rahang. Bagian manakah yang dimaksud?",
        hint: "Klik struktur akar di bagian bawah gusi yang tertanam di dalam tulang.",
        explanation: "Benar! Akar Gigi Premolar menahan beban remukan makanan dan diikat erat oleh serat ligamen periodontal ke tulang rahang."
      },
      {
        targetPart: "bone",
        question: "Pada rahang bawah, di dekat ujung akar Gigi Premolar terdapat lubang kecil (foramen mentale) tempat keluarnya cabang saraf yang memberi rasa pada bibir bawah dan dagu. Lubang ini terletak pada struktur tulang apa?",
        hint: "Klik struktur tulang rahang di bagian paling bawah yang menopang akar gigi.",
        explanation: "Sempurna! Foramen mentale berada pada Tulang Rahang di sekitar ujung akar Premolar bawah, karena itu dokter gigi berhati-hati saat melakukan tindakan bedah di area ini."
      }
    ],

    // =========================================================================
    // 4. GIGI GERAHAM BESAR (MOLAR) - 10 PERTANYAAN
    // =========================================================================
    molar: [
      {
        targetPart: "enamel",
        question: "Permukaan kunyah Gigi Geraham Besar (Molar) memiliki 4 hingga 5 tonjolan puncak (cusps) dan celah lekukan dalam (fissure) untuk menggiling makanan. Lapisan terkeras manakah yang membentuk permukaan giling ini?",
        hint: "Klik lapisan mahkota terluar berwarna putih di puncak Gigi Molar.",
        explanation: "Tepat sekali! Email Gigi Molar adalah perisai terkeras di tubuh manusia yang mampu menahan beban giling kunyahan hingga puluhan kilogram."
      },
      {
        targetPart: "enamel",
        question: "Mengapa dokter gigi sering memberikan lapisan pelindung 'Fissure Sealant' pada permukaan atas Gigi Geraham Besar anak-anak? Lapisan terluar manakah yang sedang dilindungi agar celah sempitnya tidak berlubang?",
        hint: "Pilih lapisan pelindung putih paling luar pada mahkota Gigi Molar.",
        explanation: "Benar! Celah fissure pada Email Gigi Molar sangat dalam dan sempit sehingga bulu sikat sering sulit menjangkaunya tanpa bantuan fissure sealant."
      },
      {
        targetPart: "dentin",
        question: "Di bawah lapisan email mahkota Gigi Molar yang lebar, terdapat lapisan tebal berwarna kekuningan yang meredam tekanan kunyah keras agar email tidak mudah pecah. Lapisan manakah itu?",
        hint: "Klik lapisan tengah berwarna kuning/krem di bawah email pada penampang melintang.",
        explanation: "Tepat! Dentin memiliki sifat sedikit elastis dibanding email, sehingga berfungsi sebagai bantalan peredam kejut saat Gigi Molar menggiling makanan keras."
      },
      {
        targetPart: "dentin",
        question: "Ketika lubang kecil di celah kunyah Gigi Molar menembus email, bakteri akan menyebar luas secara tersembunyi di lapisan berpori di bawahnya hingga gigi terasa ngilu saat minum es. Bagian apakah itu?",
        hint: "Pilih jaringan berwarna kekuningan yang memiliki ribuan tubulus mikroskopis.",
        explanation: "Benar sekali! Karies pada Dentin Gigi Molar sering membentuk rongga besar di bawah permukaan email yang tampak masih utuh dari luar."
      },
      {
        targetPart: "pulp",
        question: "Gigi Geraham Besar memiliki ruang kehidupan tengah yang lebar (pulp chamber) dengan beberapa tanduk saraf yang bercabang turun ke dua saluran akar (Mesial & Distal). Bagian manakah itu?",
        hint: "Klik rongga berwarna merah di tengah gigi yang bercabang ke kedua akar.",
        explanation: "Luar biasa! Pulpa & Saluran Akar Gigi Molar memiliki anatomi bercabang yang menyuplai darah dan saraf ke seluruh bagian gigi geraham."
      },
      {
        targetPart: "pulp",
        question: "Jika infeksi bakteri pada Gigi Molar menyebar dari ruang tengah hingga menembus ujung kedua saluran akarnya dan membentuk kantong nanah (abses periapikal), jaringan vital manakah yang telah terinfeksi?",
        hint: "Pilih jaringan merah berisi pembuluh darah dan serabut saraf di tengah gigi.",
        explanation: "Tepat! Infeksi yang mencapai Pulpa & Saluran Akar menyebabkan nyeri berdenyut hebat dan abses di ujung akar."
      },
      {
        targetPart: "gum",
        question: "Karena posisi Gigi Geraham Besar berada paling belakang di dalam mulut, leher gigi ini paling sering luput dari sikat gigi sehingga plak mengeras menjadi karang gigi dan membuat jaringan merah muda ini berdarah. Bagian apakah itu?",
        hint: "Klik jaringan lunak berwarna merah muda (coral pink) yang mengelilingi leher Gigi Molar.",
        explanation: "Benar! Gusi (Gingiva) di sekitar geraham belakang sangat rentan mengalami radang gusi (gingivitis) jika sikat gigi tidak menjangkau bagian belakang mulut."
      },
      {
        targetPart: "gum",
        question: "Pada geraham bungsu (Molar ketiga) yang tumbuh sebagian, jaringan lunak merah muda di atasnya sering meradang dan membengkak karena kemasukan sisa makanan (perikoronitis). Jaringan manakah yang dimaksud?",
        hint: "Perhatikan jaringan mukosa merah muda yang memeluk leher mahkota Gigi Molar.",
        explanation: "Tepat sekali! Menjaga kebersihan Gusi (Gingiva) di area geraham paling belakang sangat penting untuk mencegah peradangan jaringan lunak."
      },
      {
        targetPart: "root",
        question: "Untuk menahan beban giling kunyahan yang sangat berat, Gigi Geraham Besar rahang bawah memiliki 2 cabang struktur fondasi kokoh (Mesial & Distal) yang dilapisi sementum. Bagian manakah itu?",
        hint: "Klik kedua cabang akar di bawah gusi yang tertanam di dalam tulang rahang.",
        explanation: "Benar! Dua cabang Akar Gigi Molar (Mesial dan Distal) beserta percabangan bifurkasinya memberikan daya cengkeram ekstra kuat di dalam rahang."
      },
      {
        targetPart: "bone",
        question: "Di antara dua cabang akar Gigi Molar terdapat sekat tulang penyangga (septum interradikular), serta di bawah ujung akarnya melintas jalur saraf utama rahang bawah (Kanalis Mandibulae). Struktur tulang manakah yang menopang kedua akar ini?",
        hint: "Pilih struktur tulang rahang di bagian paling bawah yang membentuk dua soket akar.",
        explanation: "Sempurna! Tulang Alveolar Rahang membentuk soket ganda dan sekat tulang di antara cabang akar Gigi Molar agar berdiri tegak dan stabil."
      }
    ]
  }
};


