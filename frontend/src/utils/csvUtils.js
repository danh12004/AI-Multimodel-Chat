/**
 * Lấy nội dung CSV từ File hoặc URL (proxy CORS nếu cần)
 * @param {File | string} source - File object hoặc URL string
 * @returns {Promise<string>} Nội dung CSV thô
 */
export const getCsvContent = async (source) => {
  if (typeof source === "string") {
    // Xử lý URL (Cần đảm bảo backend/proxy CORS cho phép)
    const response = await fetch(source);
    if (!response.ok) {
      throw new Error(`Failed to fetch CSV from URL: ${response.statusText}`);
    }
    return await response.text();
  } else if (source instanceof File) {
    // Xử lý File upload
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsText(source);
    });
  }
  throw new Error("Invalid source type for CSV content.");
};
