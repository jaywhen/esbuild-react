import React, { useState } from "react";
import styles from "./App.module.css";
import Button from "./components/button/Button";

// 懒加载组件
const LazyComponent = React.lazy(() => import("./components/LazyComponent"));

const App = () => {
  const [showLazy, setShowLazy] = useState(false);

  return (
    <div className={styles.app}>
      <h1>Hello ESBuild</h1>
      <Button />

      <div style={{ marginTop: "20px" }}>
        <button
          onClick={() => setShowLazy(!showLazy)}
          style={{
            padding: "10px 20px",
            fontSize: "16px",
            backgroundColor: "#007acc",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          {showLazy ? "Hide" : "Show"} Lazy Component
        </button>

        {showLazy && (
          <React.Suspense fallback={<div>Loading...</div>}>
            <LazyComponent />
          </React.Suspense>
        )}
      </div>
    </div>
  );
};

export default App;
