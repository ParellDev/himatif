import RoleNavbar from "../RoleNavbar";

export default function AdminNavbar() {
  return (
    <RoleNavbar
      title="Panel Admin"
      accent="bg-blue-600"
      menu={[
        { to: "/admin", label: "Dashboard", end: true },
        { to: "/admin/surat", label: "Data Sekretaris" },
        { to: "/admin/keuangan", label: "Data Bendahara" },
      ]}
    />
  );
}