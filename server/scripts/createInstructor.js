
require("dotenv").config();

const mongoose = require("mongoose");
const readline = require("readline/promises");
const { stdin, stdout } = require("process");

const User = require("../models/User");

const rl = readline.createInterface({
  input: stdin,
  output: stdout
});

const createInstructor = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected!");

    const name = await rl.question("Enter instructor name: ");
    const email = (await rl.question("Enter instructor email: "))
      .trim()
      .toLowerCase();
    const password = await rl.question("Enter instructor password: ");

    if (!name.trim() || !email || password.length < 8) {
      throw new Error("Enter valid details. Password must be at least 8 characters.");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("An account with this email already exists.");
      return;
    }

    const instructor = await User.create({
      name: name.trim(),
      email,
      password,
      role: "instructor"
    });

    console.log("\nInstructor account created successfully!");
    console.log("Name:", instructor.name);
    console.log("Email:", instructor.email);
    console.log("Role:", instructor.role);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

createInstructor();
