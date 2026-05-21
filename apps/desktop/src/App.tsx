import { ConfigProvider, theme, App as AntApp } from "antd";
import { AppShell } from "./components/layout/AppShell";

export default function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: "#38bdf8",
          colorPrimaryHover: "#7dd3fc",
          colorPrimaryActive: "#0ea5e9",
          colorBgBase: "#0a0e14",
          colorBgContainer: "rgba(15, 20, 30, 0.7)",
          colorBorder: "rgba(56, 189, 248, 0.12)",
          colorBorderSecondary: "rgba(56, 189, 248, 0.08)",
          borderRadius: 8,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          colorText: "#e6edf3",
          colorTextSecondary: "#7d8590",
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
