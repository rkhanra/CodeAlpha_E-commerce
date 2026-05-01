const router = require("express").Router();
const Contact = require("../models/Contact");

//  SUBMIT CONTACT FORM

router.post("/", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ msg: "Required fields missing" });
    }

    const contact = new Contact({
      name,
      email,
      subject,
      message,
    });

    await contact.save();

    res.json({ msg: "Message sent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
