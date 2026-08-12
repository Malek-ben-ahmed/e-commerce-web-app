const db = require("./config/db");
const app = require('./App');
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

