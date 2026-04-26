const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  const token = req.header("Authorization");

  if (!token) return res.status(401).json({ msg: "No token" });

  try {
    const verified = jwt.verify(token, "secret123");
    req.user = verified;
    next();
  } catch {
    res.status(400).json({ msg: "Invalid token" });
  }
};