const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  const authHeader = req.header("Authorization");

  if (!authHeader) {
    return res.status(401).json({ msg: "No token" });
  }

  try {
    // Support: "Bearer token" OR "token"
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    const verified = jwt.verify(token, "secret123");
    req.user = verified;

    next();
  } catch (err) {
    res.status(400).json({ msg: "Invalid token" });
  }
};
