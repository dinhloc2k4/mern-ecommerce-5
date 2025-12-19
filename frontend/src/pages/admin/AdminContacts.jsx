import { useState, useEffect } from "react";
import { Search, MessageSquare } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import api from "../../components/services/api";

const AdminContacts = () => {
  const { success, error } = useToast();

  const [contacts, setContacts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    search: "",
  });
  const [selectedContact, setSelectedContact] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [response, setResponse] = useState("");
  const [updatingId, setUpdatingId] = useState(null); // trạng thái loading cho row

  useEffect(() => {
    fetchContacts();
  }, [filters]);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/contacts/admin/all", {
        params: filters,
      });
      setContacts(data.contacts);
      setStats(data.stats);
    } catch (err) {
      error("Không thể tải danh sách liên hệ");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (contactId, newStatus) => {
    setUpdatingId(contactId);
    try {
      await api.put(`/contacts/${contactId}/status`, { status: newStatus });
      success("Đã cập nhật trạng thái");
      fetchContacts();
    } catch (err) {
      error("Có lỗi xảy ra");
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePriorityChange = async (contactId, newPriority) => {
    setUpdatingId(contactId);
    try {
      await api.put(`/contacts/${contactId}/status`, { priority: newPriority });
      success("Đã cập nhật độ ưu tiên");
      fetchContacts();
    } catch (err) {
      error("Có lỗi xảy ra");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRespond = async () => {
    if (!response.trim()) return error("Vui lòng nhập nội dung phản hồi");

    try {
      const { data } = await api.post(
        `/contacts/${selectedContact._id}/respond`,
        { message: response }
      );
      success("Đã gửi phản hồi thành công");
      setSelectedContact(data.contact); // cập nhật modal
      setResponse("");
      setShowModal(false);
      fetchContacts();
    } catch (err) {
      error("Có lỗi xảy ra");
    }
  };

  return (
    <div className="p-6">
      {/* Header & Stats */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Quản lý liên hệ
        </h1>
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              {
                title: "Tổng số",
                value: stats.total,
                bg: "bg-white",
                text: "text-gray-900",
              },
              {
                title: "Mới",
                value: stats.new,
                bg: "bg-blue-50",
                text: "text-blue-700",
              },
              {
                title: "Đang xử lý",
                value: stats.inProgress,
                bg: "bg-yellow-50",
                text: "text-yellow-700",
              },
              {
                title: "Đã giải quyết",
                value: stats.resolved,
                bg: "bg-green-50",
                text: "text-green-700",
              },
              {
                title: "Đã đóng",
                value: stats.closed,
                bg: "bg-gray-50",
                text: "text-gray-700",
              },
            ].map((s, i) => (
              <div key={i} className={`${s.bg} p-4 rounded-lg shadow`}>
                <div className="text-sm text-gray-600">{s.title}</div>
                <div className={`text-2xl font-bold ${s.text}`}>{s.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Tìm kiếm</label>
            <div className="relative">
              <Search
                className="absolute left-3 top-3 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Tìm theo tên, email, tiêu đề..."
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                className="w-full pl-10 pr-4 py-2 border rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Trạng thái</label>
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg"
            >
              <option value="">Tất cả</option>
              <option value="new">Mới</option>
              <option value="in-progress">Đang xử lý</option>
              <option value="resolved">Đã giải quyết</option>
              <option value="closed">Đã đóng</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Độ ưu tiên</label>
            <select
              value={filters.priority}
              onChange={(e) =>
                setFilters({ ...filters, priority: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg"
            >
              <option value="">Tất cả</option>
              <option value="low">Thấp</option>
              <option value="medium">Trung bình</option>
              <option value="high">Cao</option>
              <option value="urgent">Khẩn cấp</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() =>
                setFilters({ status: "", priority: "", search: "" })
              }
              className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>
      </div>

      {/* Contacts Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="text-center py-12">Đang tải...</div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Không có liên hệ nào
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Khách hàng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Tiêu đề
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Độ ưu tiên
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Ngày tạo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {contacts.map((contact) => (
                  <tr key={contact._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">
                        {contact.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {contact.email}
                      </div>
                      {contact.phone && (
                        <div className="text-sm text-gray-500">
                          {contact.phone}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">
                        {contact.subject}
                      </div>
                      <div className="text-sm text-gray-600 line-clamp-2">
                        {contact.message}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        disabled={updatingId === contact._id}
                        value={contact.priority}
                        onChange={(e) =>
                          handlePriorityChange(contact._id, e.target.value)
                        }
                        className="text-xs px-2 py-1 border rounded"
                      >
                        <option value="low">Thấp</option>
                        <option value="medium">Trung bình</option>
                        <option value="high">Cao</option>
                        <option value="urgent">Khẩn cấp</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        disabled={updatingId === contact._id}
                        value={contact.status}
                        onChange={(e) =>
                          handleStatusChange(contact._id, e.target.value)
                        }
                        className="text-xs px-2 py-1 border rounded"
                      >
                        <option value="new">Mới</option>
                        <option value="in-progress">Đang xử lý</option>
                        <option value="resolved">Đã giải quyết</option>
                        <option value="closed">Đã đóng</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(contact.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => {
                          setSelectedContact(contact);
                          setShowModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 flex items-center gap-2"
                      >
                        <MessageSquare size={18} /> Phản hồi
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Response Modal */}
      {showModal && selectedContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">Phản hồi liên hệ</h2>

              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="mb-2">
                  <span className="font-semibold">Khách hàng:</span>{" "}
                  {selectedContact.name}
                </div>
                <div className="mb-2">
                  <span className="font-semibold">Email:</span>{" "}
                  {selectedContact.email}
                </div>
                <div className="mb-2">
                  <span className="font-semibold">Tiêu đề:</span>{" "}
                  {selectedContact.subject}
                </div>
                <div>
                  <span className="font-semibold">Nội dung:</span>
                  <p className="mt-1 text-gray-700">
                    {selectedContact.message}
                  </p>
                </div>
              </div>

              {selectedContact.response && (
                <div className="bg-green-50 p-4 rounded-lg mb-4">
                  <div className="font-semibold text-green-700 mb-2">
                    Đã phản hồi:
                  </div>
                  <p className="text-gray-700">
                    {selectedContact.response.message}
                  </p>
                  <div className="text-sm text-gray-600 mt-2">
                    {new Date(
                      selectedContact.response.respondedAt
                    ).toLocaleString("vi-VN")}
                  </div>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Nội dung phản hồi
                </label>
                <textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  rows="6"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập nội dung phản hồi..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleRespond}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  Gửi phản hồi
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setResponse("");
                    setSelectedContact(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContacts;
