require("dotenv").config();
const { app, dbReady } = require("./app");

const PORT = process.env.PORT || 4000;

dbReady
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server", err);
    process.exit(1);
  });

