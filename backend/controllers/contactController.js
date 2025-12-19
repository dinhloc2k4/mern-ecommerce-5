const Contact = require("../models/Contact");

// @desc    Tạo liên hệ mới
// @route   POST /api/contacts
// @access  Public/Private
exports.createContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message, attachments } = req.body;

    const contact = await Contact.create({
      user: req.user?._id,
      name,
      email,
      phone,
      subject,
      message,
      attachments: attachments || [],
    });

    res.status(201).json({
      message: "Đã gửi liên hệ thành công. Chúng tôi sẽ phản hồi sớm!",
      contact,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy danh sách liên hệ của user
// @route   GET /api/contacts/my-contacts
// @access  Private
exports.getMyContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({
      $or: [{ user: req.user._id }, { email: req.user.email }],
    })
      .populate("response.respondedBy", "name")
      .sort({ createdAt: -1 });

    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy chi tiết một liên hệ
// @route   GET /api/contacts/:id
// @access  Private
exports.getContactById = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("response.respondedBy", "name");

    if (!contact) {
      return res.status(404).json({ message: "Không tìm thấy liên hệ" });
    }

    // Kiểm tra quyền
    if (
      contact.user &&
      contact.user._id.toString() !== req.user._id.toString() &&
      !req.user.isAdmin
    ) {
      return res
        .status(403)
        .json({ message: "Không có quyền xem liên hệ này" });
    }

    res.json(contact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin: Lấy tất cả liên hệ
// @route   GET /api/contacts/admin/all
// @access  Private/Admin
exports.getAllContacts = async (req, res) => {
  try {
    const { status, priority, page = 1, limit = 20, search } = req.query;

    const query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
      ];
    }

    const contacts = await Contact.find(query)
      .populate("user", "name email")
      .populate("response.respondedBy", "name")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Contact.countDocuments(query);

    const stats = {
      total: await Contact.countDocuments(),
      new: await Contact.countDocuments({ status: "new" }),
      inProgress: await Contact.countDocuments({ status: "in-progress" }),
      resolved: await Contact.countDocuments({ status: "resolved" }),
      closed: await Contact.countDocuments({ status: "closed" }),
    };

    res.json({
      contacts,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
      stats,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin: Cập nhật trạng thái liên hệ
// @route   PUT /api/contacts/:id/status
// @access  Private/Admin
exports.updateContactStatus = async (req, res) => {
  try {
    const { status, priority } = req.body;

    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: "Không tìm thấy liên hệ" });
    }

    if (status) contact.status = status;
    if (priority) contact.priority = priority;

    await contact.save();

    res.json(contact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin: Phản hồi liên hệ
// @route   POST /api/contacts/:id/respond
// @access  Private/Admin
exports.respondToContact = async (req, res) => {
  try {
    const { message } = req.body;

    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: "Không tìm thấy liên hệ" });
    }

    contact.response = {
      message,
      respondedBy: req.user._id,
      respondedAt: new Date(),
    };

    contact.status = "resolved";

    await contact.save();

    const populatedContact = await Contact.findById(contact._id).populate(
      "response.respondedBy",
      "name email"
    );

    res.json({
      message: "Đã phản hồi thành công",
      contact: populatedContact,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin: Xóa liên hệ
// @route   DELETE /api/contacts/:id
// @access  Private/Admin
exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: "Không tìm thấy liên hệ" });
    }

    await contact.deleteOne();

    res.json({ message: "Đã xóa liên hệ" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin: Thống kê liên hệ
// @route   GET /api/contacts/admin/stats
// @access  Private/Admin
exports.getContactStats = async (req, res) => {
  try {
    const stats = {
      total: await Contact.countDocuments(),
      byStatus: {
        new: await Contact.countDocuments({ status: "new" }),
        inProgress: await Contact.countDocuments({ status: "in-progress" }),
        resolved: await Contact.countDocuments({ status: "resolved" }),
        closed: await Contact.countDocuments({ status: "closed" }),
      },
      byPriority: {
        low: await Contact.countDocuments({ priority: "low" }),
        medium: await Contact.countDocuments({ priority: "medium" }),
        high: await Contact.countDocuments({ priority: "high" }),
        urgent: await Contact.countDocuments({ priority: "urgent" }),
      },
      thisMonth: await Contact.countDocuments({
        createdAt: {
          $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      }),
      pending: await Contact.countDocuments({
        status: { $in: ["new", "in-progress"] },
      }),
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
