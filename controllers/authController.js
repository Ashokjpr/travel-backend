import bcrypt from "bcrypt";
import User from "../models/User.js";

/**
 * REGISTER / LOGIN (combined for simplicity)
 */
export const loginUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        console.log("Login Attempt:", { username, email, passwordProvided: !!password });

        if (!username || !email || !password) {
            console.log("Missing fields");
            return res.status(400).json({ message: "All fields required" });
        }

        let user = await User.findOne({ email });
        console.log("User found:", !!user);

        // 👉 If user does not exist → REGISTER
        if (!user) {
            console.log("User not found, registering new user");
            const hashedPassword = await bcrypt.hash(password, 10);

            user = await User.create({
                username,
                email,
                password: hashedPassword,
            });

            return res.status(201).json({
                message: "User registered successfully",
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                },
            });
        }

        // 👉 If user exists → LOGIN
        console.log("Verifying password for existing user");
        const isMatch = await bcrypt.compare(password, user.password);
        console.log("Password match:", isMatch);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
            },
        });

    } catch (err) {
        console.error("Auth Error:", err);
        res.status(500).json({ message: "Server error" });
    }
};
