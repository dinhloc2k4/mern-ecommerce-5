exports.uploadImages = (req, res) => {
  try {
    if (!req.files || req.files.length === 0)
      return res.status(400).json({ message: "No files uploaded" });

    const host =
      process.env.SERVER_URL || `${req.protocol}://${req.get("host")}`;

    const files = req.files.map((f) => `${host}/uploads/${f.filename}`);

    res.status(201).json({ files });
  } catch (err) {
    res.status(500).json({ message: "Upload failed" });
  }
};
