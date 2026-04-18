import bcrypt from "bcrypt";

const saltRounds = 10;

/**
 * Asynchronously hashes a password using bcrypt.
 * @param {string} password - The plaintext password.
 * @returns {Promise<string>} - The hashed password.
 */
export const hashPassword = async (password) => {
  try {
    console.log("🔐 Hashing password...");
    const salt = await bcrypt.genSalt(saltRounds);
    const hashed = await bcrypt.hash(password, salt);
    console.log("✅ Password hashed successfully");
    return hashed;
  } catch (err) {
    console.error("❌ Error while hashing password:", err);
    throw err;
  }
};

/**
 * Asynchronously compares a plaintext password with a hashed one.
 * @param {string} plain - The plaintext password.
 * @param {string} hashed - The hashed password from the DB.
 * @returns {Promise<boolean>} - Whether the passwords match.
 */
export const comparePassword = async (plain, hashed) => {
  try {
    console.log("🔍 Comparing plain and hashed password...");
    const result = await bcrypt.compare(plain, hashed);
    console.log(result ? "✅ Password match" : "❌ Password mismatch");
    return result;
  } catch (err) {
    console.error("❌ Error during password comparison:", err);
    throw err;
  }
};
