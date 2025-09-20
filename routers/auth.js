// routes/auth.js
const express = require("express");
const User = require("../models/User");
const router = express.Router();

// Middleware kiểm tra đăng nhập
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Bạn chưa đăng nhập" });
  }
  next();
}

// Đăng ký
router.post("/register", async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json({ message: "Đăng ký tài khoản thành công!" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Đăng nhập
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "Sai tài khoản hoặc mật khẩu" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ error: "Sai tài khoản hoặc mật khẩu" });

    // Lưu thông tin vào session
    req.session.userId = user._id;
    req.session.username = user.username;

    res.json({ message: "Đăng nhập thành công", username: user.username });
  } catch (err) {
    res.status(500).json({ error: "Lỗi server" });
  }
});

// Đăng xuất
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: "Đăng xuất thất bại" });
    res.clearCookie("connect.sid"); // tên cookie mặc định của express-session
    res.json({ message: "Đăng xuất thành công" });
  });
});

// Lấy thông tin user hiện tại
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).select("username");
    if (!user) {
      return res.status(404).json({ error: "Không tìm thấy user" });
    }

    res.json({
      message: "Bạn đang đăng nhập",
      userId: req.session.userId,
      username: user.username,
    });
  } catch (err) {
    res.status(500).json({ error: "Lỗi server" });
  }
});

module.exports = router;
