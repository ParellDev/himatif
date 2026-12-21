import RoleNavbar from "../RoleNavbar";

export default function SekretarisNavbar() {
  return (
    <RoleNavbar
      title="Panel Sekretaris"
      accent="bg-emerald-600"
      menu={[
        { to: "/sekretaris", label: "Dashboard", end: true },
        { to: "/sekretaris/surat-masuk", label: "Surat Masuk" },
        { to: "/sekretaris/surat-keluar", label: "Surat Keluar" },
      ]}
    />
  );
}