import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Info } from "lucide-react";
export const descriptions: Record<string, string> = {
  "Weather of Our Journey":
    "Gambarkan perjalananmu selama tahun 2026 melalui pilihan cuaca.",
  Sunny: "Perjalanan tahun ini terasa menyenangkan dan berjalan dengan baik.",
  "Partly Cloudy":
    "Perjalanan cukup baik meskipun terdapat beberapa tantangan.",
  Rainy: "Perjalanan terasa cukup berat dan penuh tantangan.",
  Stormy: "Perjalanan terasa sangat berat dan penuh tekanan.",
  Rainbow:
    "Terdapat tantangan, tetapi juga banyak hal positif yang didapatkan.",
  Foggy: "Perjalanan terasa penuh ketidakpastian atau kebingungan.",
  Workload:
    "Ceritakan kendala terkait beban kerja, kapasitas, atau pembagian pekerjaan.",
  Requirement:
    "Ceritakan kendala terkait kejelasan, kelengkapan, atau perubahan requirement.",
  Communication: "Ceritakan kendala komunikasi dan koordinasi selama bekerja.",
  Deadline: "Ceritakan kendala terkait target waktu dan timeline pekerjaan.",
  "Testing Process":
    "Ceritakan kendala dalam persiapan, pelaksanaan, atau evaluasi proses testing.",
  Technical:
    "Ceritakan kendala teknis terkait tools, sistem, atau environment.",
  "Project Pressure":
    "Ceritakan tekanan yang dirasakan selama menjalankan project.",
  Support:
    "Ceritakan dukungan yang kamu butuhkan agar dapat bekerja lebih baik.",
  Others: "Ceritakan kendala lain yang belum tercakup dalam kategori tersedia.",
  "My Feelings": "Ceritakan perasaanmu selama menjalani pekerjaan tahun ini.",
  "My Unspoken Stories":
    "Sampaikan hal yang selama ini belum sempat kamu ceritakan.",
  "My Team": "Ceritakan pengalamanmu bekerja bersama tim.",
  "My Camp Leader":
    "Sampaikan masukan terkait arahan dan dukungan dari leader.",
  "My Safe Space":
    "Sampaikan hal yang membuatmu merasa lebih nyaman dan didengarkan.",
  Safety: "Refleksikan rasa aman dalam menyampaikan pendapat atau kendala.",
  "Tidak ada yang ingin saya bagikan":
    "Selesaikan aktivitas tanpa harus membagikan cerita pribadi.",
  "Personal Achievement": "Ceritakan pencapaian pribadi yang kamu banggakan.",
  "Skill Growth": "Ceritakan kemampuan baru yang berhasil kamu kembangkan.",
  "Project Innovation":
    "Bagikan inovasi atau mekanisme baru yang diterapkan di project.",
  "Team Achievement": "Ceritakan keberhasilan yang dicapai bersama tim.",
  "Dino Appreciation":
    "Berikan apresiasi kepada rekan yang memberikan dampak positif.",
  "Knowledge Seed":
    "Bagikan pengetahuan atau praktik yang dapat dipelajari rekan lain.",
  "Learning Seed":
    "Sampaikan kebutuhan atau topik pembelajaran yang ingin kamu pelajari.",
  "Growth Seed": "Sampaikan rencana pengembangan kemampuanmu ke depan.",
  Keep: "Hal baik yang ingin dipertahankan pada tahun berikutnya.",
  Leave: "Kebiasaan atau mekanisme yang ingin ditinggalkan.",
  Start: "Hal baru yang ingin mulai diterapkan.",
  "My Wish for 2027": "Sampaikan harapanmu untuk perjalanan QA di tahun 2027.",
  "Test Preparation": "Menyiapkan skenario, data, dan lingkungan pengujian.",
  "Functional Testing": "Menguji fungsi sesuai kebutuhan pengguna.",
  "API Testing": "Memeriksa permintaan dan respons layanan API.",
  "UI Automation": "Menjalankan pengujian antarmuka secara otomatis.",
  "Performance Testing":
    "Mengukur kecepatan dan ketahanan saat beban meningkat.",
  "Security Testing": "Menilai perlindungan akses dan data.",
  "Database & SQL": "Memeriksa konsistensi data melalui kueri.",
  "AI & Productivity": "Menggunakan AI untuk membantu pekerjaan QA.",
  Documentation: "Menyusun panduan dan catatan pengujian.",
  "Project Management": "Mengatur lingkup, waktu, dan koordinasi proyek.",
  Troubleshooting: "Menelusuri dan mengatasi penyebab masalah.",
  "Ready to Use": "Bisa langsung diterapkan.",
  "Need Documentation": "Perlu panduan tertulis sebelum digunakan.",
  "Need Sharing Session": "Perlu sesi berbagi bersama tim.",
  "Workload & Capacity": "Menyeimbangkan beban kerja dengan kapasitas tim.",
  "QA Process": "Memperbaiki alur kerja dan proses pengujian.",
  "Tools & Automation": "Memilih alat dan mengotomatisasi pekerjaan berulang.",
  "Knowledge Sharing": "Membagikan pengalaman dan praktik baik.",
  "Team Culture": "Membangun kebiasaan bekerja bersama.",
  "Leadership & Support": "Mendapatkan arahan dan dukungan pemimpin.",
  "Career & Development": "Merencanakan pertumbuhan karier dan keterampilan.",
};
export function Hint({ name }: { name: string }) {
  const id = useId(),
    ref = useRef<HTMLButtonElement>(null),
    [point, set] = useState<{ left: number; top: number }>();
  function show() {
    const box = ref.current!.getBoundingClientRect();
    window.dispatchEvent(new Event("camp-hint"));
    set({
      left: Math.max(10, Math.min(innerWidth - 286, box.right - 200)),
      top:
        box.bottom + 120 > innerHeight
          ? Math.max(6, box.top - 114)
          : box.bottom + 4,
    });
  }
  useEffect(() => {
    if (!point) return;
    const hide = () => set(undefined);
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) hide();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        hide();
      }
    };
    window.addEventListener("keydown", esc, true);
    window.addEventListener("pointerdown", outside, true);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("camp-hint", hide);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("keydown", esc, true);
      window.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("camp-hint", hide);
      window.removeEventListener("resize", hide);
    };
  }, [point]);
  if (!Object.hasOwn(descriptions, name)) return null;
  return (
    <>
      <button
        ref={ref}
        type="button"
        className="hint"
        aria-label={"Info " + name}
        aria-describedby={point ? id : undefined}
        onFocus={show}
        onBlur={() => set(undefined)}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") show();
        }}
        onPointerLeave={(e) => {
          if (
            e.pointerType === "mouse" &&
            document.activeElement !== ref.current
          )
            set(undefined);
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          show();
        }}
      >
        <Info size={18} />
      </button>
      {point &&
        createPortal(
          <span id={id} role="tooltip" className="camp-tip" style={point}>
            {descriptions[name]}
          </span>,
          ref.current?.closest("dialog") ?? document.body,
        )}
    </>
  );
}
