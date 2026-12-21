import RoleNavbar from "../RoleNavbar";

export default function BendaharaNavbar() {
  return (
    <RoleNavbar
      title="Panel Bendahara"
      accent="bg-amber-600"
      menu={[
        { to: "/bendahara", label: "Dashboard", end: true },
        { to: "/bendahara/pemasukan", label: "Pemasukan" },
        { to: "/bendahara/pengeluaran", label: "Pengeluaran" },
        { to: "/bendahara/laporan", label: "Laporan Keuangan" },
      ]}
    />
  );
}