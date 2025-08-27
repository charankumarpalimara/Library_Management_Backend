const express = require("express");
const connectDB = require("./config/db");
const dotenv = require("dotenv");
const userRoutes = require("./routes/user");
const bookRoutes = require("./routes/book");
const borrowingRoutes = require("./routes/borrowing");
const reportRoutes = require("./routes/reports");
const notificationRoutes = require("./routes/notifications");
const { setupGraphQL } = require("./graphql/server");

dotenv.config();

// Debug: Check if environment variables are loaded
// console.log('JWT Secret:', process.env.JWT_SECRETE_TOKEN);
// console.log('Mongo URI:', process.env.MONGO_URI);

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

connectDB();

app.use("/api/user", userRoutes);
app.use("/api/book", bookRoutes);
app.use("/api/borrowing", borrowingRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/notifications", notificationRoutes);

// Setup GraphQL
setupGraphQL(app).then(() => {
    app.listen(process.env.PORT || 3000, () => {
        console.log(`Server is running on port ${process.env.PORT || 3000}`);
        console.log(`📚 REST API available at http://localhost:${process.env.PORT || 3000}/api`);
        console.log(`🚀 GraphQL available at http://localhost:${process.env.PORT || 3000}/graphql`);
    });
}).catch(error => {
    console.error('Failed to setup GraphQL:', error);
    process.exit(1);
});



