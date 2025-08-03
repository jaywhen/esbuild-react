const LazyComponent = () => {
  return (
    <div
      style={{
        padding: "20px",
        margin: "10px",
        border: "2px solid #007acc",
        borderRadius: "8px",
        backgroundColor: "#f0f8ff",
      }}
    >
      <h3>Lazy Component</h3>
      <p>This component will be split into a separate file</p>
      <p>It will only be loaded when needed</p>
    </div>
  );
};

export default LazyComponent;
