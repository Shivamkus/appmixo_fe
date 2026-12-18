import React from "react";
import { ConfigProvider } from "antd";
import Dashboard from "./pages/Dashboard";

const App: React.FC = () => {
  return (
    <ConfigProvider>
      <Dashboard />
    </ConfigProvider>
  );
};

export default App;
