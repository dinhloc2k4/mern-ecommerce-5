// frontend/components/services/upload.js
import axios from "axios";

export const uploadImage = async (file) => {
  try {
    const formData = new FormData();
    formData.append("images", file); // match với multer.array("images")

    const res = await axios.post(
      "http://localhost:5000/api/uploads/images",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    // backend trả về { files: [...] }
    if (res.data.files && res.data.files.length > 0) return res.data.files[0];

    return "";
  } catch (err) {
    console.error("Upload failed:", err);
    return "";
  }
};
