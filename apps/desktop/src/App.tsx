import { ConfigProvider, theme, App as AntApp } from "antd";
import { AppShell } from "./components/layout/AppShell";

export default function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: "#38bdf8",
          colorPrimaryHover: "#0ea5e9",
          colorPrimaryActive: "#0284c7",
          colorBgBase: "#ffffff",
          colorBgContainer: "#f8fafc",
          colorBorder: "#e2e8f0",
          colorBorderSecondary: "#f1f5f9",
          borderRadius: 8,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          colorText: "#1e293b",
          colorTextSecondary: "#64748b",
          fontSize: 13,
        },
      }}
    >
      <AntApp>
        <AppShell />
      </AntApp>
    </ConfigProvider>
  );
}
