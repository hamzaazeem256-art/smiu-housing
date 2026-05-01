const app = require("./app");
const { connectDatabase } = require("./config/db");

const PORT = Number(process.env.PORT || 5000);

connectDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to connect MongoDB:", error.message);
    process.exit(1);
  });
