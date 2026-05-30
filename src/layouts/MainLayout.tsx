import Sidebar from "../components/Sidebar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",   // ← evita scroll en el layout
      }}
    >
      <Sidebar />

      <div
        style={{
          flex: 1,
          height: "100vh",
          overflow: "hidden",  // ← el scroll lo maneja cada página internamente
          padding: "18px 24px",
          background: "#f4f7fb",
        }}
      >
        {children}
      </div>
    </div>
  );
}