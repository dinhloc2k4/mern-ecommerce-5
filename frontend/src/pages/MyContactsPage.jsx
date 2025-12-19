import { useEffect, useState } from "react";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import api from "../components/services/api";

const MyContactsPage = () => {
  const { user } = useAuth();
  const { error } = useToast();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchContacts();
  }, [user]);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/contacts/my-contacts");
      setContacts(data);
    } catch (err) {
      error("Không thể tải danh sách liên hệ");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      new: { label: "Mới", color: "bg-blue-100 text-blue-700" },
      "in-progress": {
        label: "Đang xử lý",
        color: "bg-yellow-100 text-yellow-700",
      },
      resolved: {
        label: "Đã giải quyết",
        color: "bg-green-100 text-green-700",
      },
      closed: { label: "Đã đóng", color: "bg-gray-100 text-gray-700" },
    };
    const info = statusMap[status] || statusMap.new;
    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-semibold ${info.color}`}
      >
        {info.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
            📧 Liên hệ của tôi
          </h1>

          {loading ? (
            <div className="text-center py-10">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Đang tải...</p>
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">📭</div>
              <h2 className="text-2xl font-bold mb-2">Chưa có liên hệ nào</h2>
              <p className="text-gray-600 mb-6">
                Bạn chưa gửi yêu cầu liên hệ nào. Hãy liên hệ với chúng tôi nếu
                cần hỗ trợ!
              </p>
              <a
                href="/contacts"
                className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Gửi liên hệ mới
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {contacts.map((contact) => (
                <div
                  key={contact._id}
                  className="border rounded-lg overflow-hidden hover:shadow-md transition"
                >
                  {/* Header */}
                  <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-lg">{contact.subject}</h3>
                      <p className="text-sm text-gray-600">
                        Gửi lúc:{" "}
                        {new Date(contact.createdAt).toLocaleString("vi-VN")}
                      </p>
                    </div>
                    {getStatusBadge(contact.status)}
                  </div>

                  {/* Nội dung */}
                  <div className="p-4">
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 mb-1">
                        <strong>Nội dung liên hệ:</strong>
                      </p>
                      <p className="text-gray-800 bg-gray-50 p-3 rounded">
                        {contact.message}
                      </p>
                    </div>

                    {/* Phản hồi từ admin */}
                    {contact.response && (
                      <div className="mt-4 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-green-700 font-bold">
                            ✓ Phản hồi từ quản trị viên
                          </span>
                        </div>
                        <p className="text-gray-800 mb-2">
                          {contact.response.message}
                        </p>
                        <div className="text-sm text-gray-600">
                          Phản hồi bởi:{" "}
                          <span className="font-semibold">
                            {contact.response.respondedBy?.name || "Admin"}
                          </span>{" "}
                          -{" "}
                          {new Date(
                            contact.response.respondedAt
                          ).toLocaleString("vi-VN")}
                        </div>
                      </div>
                    )}

                    {/* Chưa có phản hồi */}
                    {!contact.response && contact.status !== "closed" && (
                      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-center">
                        <p className="text-yellow-800 text-sm">
                          ⏳ Chúng tôi đang xem xét yêu cầu của bạn. Vui lòng
                          đợi phản hồi!
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Nút gửi liên hệ mới */}
        {contacts.length > 0 && (
          <div className="text-center mt-6">
            <a
              href="/contacts"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              + Gửi liên hệ mới
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyContactsPage;
