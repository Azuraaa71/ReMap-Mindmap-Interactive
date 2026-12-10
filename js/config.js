const STORAGE_KEY = 'mindmap_interaktif_v1';

const PALETTE = [
  { id: 'indigo', hex: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe', text: '#312e81' },
  { id: 'emerald', hex: '#059669', bg: '#ecfdf5', border: '#a7f3d0', text: '#064e3b' },
  { id: 'amber', hex: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#78350f' },
  { id: 'rose', hex: '#e11d48', bg: '#fff1f2', border: '#fecdd3', text: '#881337' },
  { id: 'sky', hex: '#0284c7', bg: '#f0f9ff', border: '#bae6fd', text: '#0c4a6e' },
  { id: 'violet', hex: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#4c1d95' },
  { id: 'slate', hex: '#475569', bg: '#f1f5f9', border: '#cbd5e1', text: '#1e293b' }
];

const TEMPLATES = {
  product: () => ({
    rootId: 'n1',
    nodes: {
      n1: { id: 'n1', parentId: null, title: 'Peluncuran Produk Digital', note: 'Target peluncuran Q1 dengan MVP yang fokus pada kebutuhan pengguna utama.', color: 'indigo', x: 0, y: 0, collapsed: false, children: ['n2', 'n3', 'n4', 'n5'] },
      n2: { id: 'n2', parentId: 'n1', title: 'Riset & Validasi', note: 'Wawancara 15 calon pengguna & analisis kompetitor.', color: 'sky', x: -300, y: -150, collapsed: false, children: ['n2a', 'n2b'] },
      n2a: { id: 'n2a', parentId: 'n2', title: 'Survei Masalah Utama', note: '', color: 'sky', x: -530, y: -210, collapsed: false, children: [] },
      n2b: { id: 'n2b', parentId: 'n2', title: 'Analisis Kompetitor', note: '', color: 'sky', x: -530, y: -100, collapsed: false, children: [] },
      n3: { id: 'n3', parentId: 'n1', title: 'Pengembangan MVP', note: 'Fokus pada 3 fitur inti yang paling berdampak.', color: 'emerald', x: 300, y: -150, collapsed: false, children: ['n3a', 'n3b'] },
      n3a: { id: 'n3a', parentId: 'n3', title: 'Desain UI/UX', note: '', color: 'emerald', x: 530, y: -210, collapsed: false, children: [] },
      n3b: { id: 'n3b', parentId: 'n3', title: 'Prototipe & Uji Coba', note: '', color: 'emerald', x: 530, y: -100, collapsed: false, children: [] },
      n4: { id: 'n4', parentId: 'n1', title: 'Strategi Pemasaran', note: '', color: 'amber', x: 300, y: 150, collapsed: false, children: ['n4a', 'n4b'] },
      n4a: { id: 'n4a', parentId: 'n4', title: 'Landing Page & Waitlist', note: '', color: 'amber', x: 530, y: 100, collapsed: false, children: [] },
      n4b: { id: 'n4b', parentId: 'n4', title: 'Konten Media Sosial', note: '', color: 'amber', x: 530, y: 210, collapsed: false, children: [] },
      n5: { id: 'n5', parentId: 'n1', title: 'Evaluasi & Metrik', note: 'Pantau retensi minggu pertama dan feedback pengguna.', color: 'rose', x: -300, y: 150, collapsed: false, children: ['n5a'] },
      n5a: { id: 'n5a', parentId: 'n5', title: 'KPI Aktivasi Pengguna', note: '', color: 'rose', x: -530, y: 150, collapsed: false, children: [] }
    }
  }),
  study: () => ({
    rootId: 's1',
    nodes: {
      s1: { id: 's1', parentId: null, title: 'Rencana Belajar & Skill', note: 'Target belajar terstruktur 12 minggu.', color: 'emerald', x: 0, y: 0, collapsed: false, children: ['s2', 's3', 's4'] },
      s2: { id: 's2', parentId: 's1', title: 'Fondasi Teori', note: '30 menit membaca dokumentasi/buku setiap pagi.', color: 'indigo', x: -290, y: -120, collapsed: false, children: ['s2a', 's2b'] },
      s2a: { id: 's2a', parentId: 's2', title: 'Konsep Dasar', note: '', color: 'indigo', x: -520, y: -170, collapsed: false, children: [] },
      s2b: { id: 's2b', parentId: 's2', title: 'Ringkasan Catatan', note: '', color: 'indigo', x: -520, y: -70, collapsed: false, children: [] },
      s3: { id: 's3', parentId: 's1', title: 'Proyek Praktik', note: 'Bangun 2 portofolio nyata.', color: 'amber', x: 290, y: -120, collapsed: false, children: ['s3a'] },
      s3a: { id: 's3a', parentId: 's3', title: 'Studi Kasus Mini', note: '', color: 'amber', x: 520, y: -120, collapsed: false, children: [] },
      s4: { id: 's4', parentId: 's1', title: 'Evaluasi Mingguan', note: '', color: 'violet', x: 290, y: 130, collapsed: false, children: ['s4a'] },
      s4a: { id: 's4a', parentId: 's4', title: 'Review & Refleksi', note: '', color: 'violet', x: 520, y: 130, collapsed: false, children: [] }
    }
  }),
  brainstorm: () => ({
    rootId: 'b1',
    nodes: {
      b1: { id: 'b1', parentId: null, title: 'Ide Konten Kreatif', note: '', color: 'amber', x: 0, y: 0, collapsed: false, children: ['b2', 'b3', 'b4'] },
      b2: { id: 'b2', parentId: 'b1', title: 'Edukasi Singkat', note: 'Tips praktis 60 detik.', color: 'sky', x: -280, y: -100, collapsed: false, children: [] },
      b3: { id: 'b3', parentId: 'b1', title: 'Studi Kasus Nyata', note: '', color: 'rose', x: 280, y: -100, collapsed: false, children: [] },
      b4: { id: 'b4', parentId: 'b1', title: 'Tanya Jawab Komunitas', note: '', color: 'emerald', x: 0, y: 180, collapsed: false, children: [] }
    }
  }),
  blank: () => ({
    rootId: 'r1',
    nodes: {
      r1: { id: 'r1', parentId: null, title: 'Topik Utama', note: 'Klik 2x untuk mengubah judul, atau tekan Tab untuk menambah cabang.', color: 'indigo', x: 0, y: 0, collapsed: false, children: [] }
    }
  })
};
